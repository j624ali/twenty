import { Injectable, Logger } from '@nestjs/common';

import { GlobalWorkspaceOrmManager } from 'src/engine/twenty-orm/global-workspace-datasource/global-workspace-orm.manager';
import { buildSystemAuthContext } from 'src/engine/twenty-orm/utils/build-system-auth-context.util';
import { CompanyWorkspaceEntity } from 'src/modules/company/standard-objects/company.workspace-entity';
import { AutoNamingService } from 'src/modules/friendshipfast/auto-naming/auto-naming.service';
import { WooCommerceOrderDto } from 'src/modules/friendshipfast/dtos/woocommerce-order.dto';
import {
  FriendshipFastException,
  FriendshipFastExceptionCode,
} from 'src/modules/friendshipfast/exceptions/friendshipfast.exception';
import { InvoiceEntity } from 'src/modules/friendshipfast/types/friendshipfast.types';
import {
  buildCompanyPayload,
  buildOpportunityName,
  buildOpportunityPayload,
  parseWooOrder,
  toCurrencyMicros,
} from 'src/modules/friendshipfast/utils/woocommerce.utils';
import { OpportunityWorkspaceEntity } from 'src/modules/opportunity/standard-objects/opportunity.workspace-entity';
import { TaskTargetWorkspaceEntity } from 'src/modules/task/standard-objects/task-target.workspace-entity';
import { TaskWorkspaceEntity } from 'src/modules/task/standard-objects/task.workspace-entity';

@Injectable()
export class WooCommerceWebhookService {
  private readonly logger = new Logger(WooCommerceWebhookService.name);

  constructor(
    private readonly globalWorkspaceOrmManager: GlobalWorkspaceOrmManager,
    private readonly autoNamingService: AutoNamingService,
  ) {}

  async handleWooCommerceOrder(
    workspaceId: string,
    orderDto: WooCommerceOrderDto,
    headers: Record<string, string>,
  ) {
    try {
      const authContext = buildSystemAuthContext(workspaceId);

      return await this.globalWorkspaceOrmManager.executeInWorkspaceContext(
        authContext,
        async () => {
          const parsedOrder = parseWooOrder(headers, orderDto);
          const email = parsedOrder.customer.email;

          if (!email) {
            throw new Error('Missing customer email');
          }

          // 1. Find or create company
          const companyId = await this.findOrCreateCompany(
            workspaceId,
            parsedOrder,
          );

          // 2. Create opportunity
          const { opportunityId, opportunityName } =
            await this.createOpportunity(workspaceId, parsedOrder, companyId);

          // 3. Create invoice
          await this.ensureInvoiceForOpportunity(
            workspaceId,
            parsedOrder,
            opportunityId,
          );

          // 4. Create task
          const taskId = await this.createTask(workspaceId, opportunityName);

          // 5. Link task to opportunity
          await this.linkTaskToOpportunity(workspaceId, taskId, opportunityId);

          return {
            success: true,
            companyId,
            opportunityId,
            taskId,
          };
        },
      );
    } catch (error) {
      this.logger.error(`Error processing WooCommerce order: ${error.message}`, {
        stack: error.stack,
        workspaceId,
      });

      if (error instanceof FriendshipFastException) {
        throw error;
      }

      throw new FriendshipFastException(
        `Failed to process WooCommerce order: ${error.message}`,
        FriendshipFastExceptionCode.WEBHOOK_PROCESSING_ERROR,
      );
    }
  }

  private async findOrCreateCompany(workspaceId: string, parsedOrder: any) {
    const companyRepository =
      await this.globalWorkspaceOrmManager.getRepository<CompanyWorkspaceEntity>(
        workspaceId,
        'company',
        { shouldBypassPermissionChecks: true },
      );

    const email = parsedOrder.customer.email;

    const existing = await companyRepository.findOne({
      where: {
        emails: { primaryEmail: email },
      } as any,
    });

    if (existing) {
      this.logger.log(
        `Found existing company for email ${email}: ${existing.id}`,
      );

      return existing.id;
    }

    const companyPayload = buildCompanyPayload(parsedOrder.customer);
    const created = await companyRepository.save(companyPayload);

    this.logger.log(`Created new company for email ${email}: ${created.id}`);

    return created.id;
  }

  private async createOpportunity(
    workspaceId: string,
    parsedOrder: any,
    companyId: string,
  ) {
    const opportunityRepository =
      await this.globalWorkspaceOrmManager.getRepository<OpportunityWorkspaceEntity>(
        workspaceId,
        'opportunity',
        { shouldBypassPermissionChecks: true },
      );

    const sequenceName =
      await this.autoNamingService.generateOpportunityName(workspaceId);
    const opportunityName = `${sequenceName} — ${buildOpportunityName(parsedOrder)}`;

    const opportunityPayload = buildOpportunityPayload(
      parsedOrder,
      companyId,
      opportunityName,
    );
    const created = await opportunityRepository.save(opportunityPayload);

    this.logger.log(
      `Created opportunity for order ${parsedOrder.order.number}: ${created.id}`,
    );

    return { opportunityId: created.id, opportunityName: created.name };
  }

  private async ensureInvoiceForOpportunity(
    workspaceId: string,
    parsedOrder: any,
    opportunityId: string,
  ) {
    const invoiceRepository =
      await this.globalWorkspaceOrmManager.getRepository<InvoiceEntity>(
        workspaceId,
        'invoice',
        { shouldBypassPermissionChecks: true },
      );

    const existing = await invoiceRepository.findOne({
      where: { orderId: opportunityId } as any,
    });

    if (existing) {
      return existing.id;
    }

    const amountMicros = toCurrencyMicros(parsedOrder.order.total);
    const currencyCode = parsedOrder.order.currency || 'CAD';
    const sequenceName =
      await this.autoNamingService.generateInvoiceName(workspaceId);
    const wooContext = parsedOrder.order.number
      ? `WooCommerce #${parsedOrder.order.number}`
      : `WooCommerce ${parsedOrder.order.id}`;

    const name = `${sequenceName} — ${wooContext}`;

    const invoicePayload: any = {
      orderId: opportunityId,
      total: { amountMicros: amountMicros, currencyCode },
      name,
    };

    const created = await invoiceRepository.save(invoicePayload);

    this.logger.log(
      `Created invoice for opportunity ${opportunityId}: ${created.id}`,
    );

    return created.id;
  }

  private async createTask(workspaceId: string, opportunityName: string) {
    const taskRepository =
      await this.globalWorkspaceOrmManager.getRepository<TaskWorkspaceEntity>(
        workspaceId,
        'task',
        { shouldBypassPermissionChecks: true },
      );

    const task = await taskRepository.save({
      title: `Confirm Order: ${opportunityName}`,
      status: 'TODO',
    });

    this.logger.log(`Created task: ${task.id}`);

    return task.id;
  }

  private async linkTaskToOpportunity(
    workspaceId: string,
    taskId: string,
    opportunityId: string,
  ) {
    const taskTargetRepository =
      await this.globalWorkspaceOrmManager.getRepository<TaskTargetWorkspaceEntity>(
        workspaceId,
        'taskTarget',
        { shouldBypassPermissionChecks: true },
      );

    await taskTargetRepository.save({
      taskId,
      opportunityId,
    });
    this.logger.log(`Linked task ${taskId} to opportunity ${opportunityId}`);
  }
}


