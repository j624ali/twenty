import { Injectable, Logger } from '@nestjs/common';

import { GlobalWorkspaceOrmManager } from 'src/engine/twenty-orm/global-workspace-datasource/global-workspace-orm.manager';
import { buildSystemAuthContext } from 'src/engine/twenty-orm/utils/build-system-auth-context.util';
import { FRIENDSHIPFAST_CONSTANTS } from 'src/modules/friendshipfast/constants/friendshipfast.constants';
import {
    type ExpenseEntity,
    type InvoiceEntity,
} from 'src/modules/friendshipfast/types/friendshipfast.types';
import { OpportunityWorkspaceEntity } from 'src/modules/opportunity/standard-objects/opportunity.workspace-entity';

@Injectable()
export class ProfitCalculatorService {
  private readonly logger = new Logger(ProfitCalculatorService.name);

  constructor(
    private readonly globalWorkspaceOrmManager: GlobalWorkspaceOrmManager,
  ) {}

  async calculate(workspaceId: string, opportunityId: string): Promise<void> {
    if (!opportunityId) return;

    const authContext = buildSystemAuthContext(workspaceId);

    await this.globalWorkspaceOrmManager.executeInWorkspaceContext(
      authContext,
      async () => {
        const opportunityRepository =
          await this.globalWorkspaceOrmManager.getRepository<OpportunityWorkspaceEntity>(
            workspaceId,
            'opportunity',
            { shouldBypassPermissionChecks: true },
          );

        const invoiceRepository =
          await this.globalWorkspaceOrmManager.getRepository<InvoiceEntity>(
            workspaceId,
            'invoice',
            { shouldBypassPermissionChecks: true },
          );

        const expenseRepository =
          await this.globalWorkspaceOrmManager.getRepository<ExpenseEntity>(
            workspaceId,
            'expense',
            { shouldBypassPermissionChecks: true },
          );

        const [invoices, expenses, opportunity] = await Promise.all([
          invoiceRepository.find({ where: { orderId: opportunityId } }),
          expenseRepository.find({ where: { orderId: opportunityId } }),
          opportunityRepository.findOne({ where: { id: opportunityId } }),
        ]);

        let finalInvoices = invoices;
        let finalExpenses = expenses;

        // Fallback: If 0 found with orderId, try querying by relation 'order'
        if (invoices.length === 0) {
          finalInvoices = await invoiceRepository.find({
            where: { order: { id: opportunityId } },
          });
        }
        if (expenses.length === 0) {
          finalExpenses = await expenseRepository.find({
            where: { order: { id: opportunityId } },
          });
        }

        if (!opportunity) {
          this.logger.warn(
            `${FRIENDSHIPFAST_CONSTANTS.LOG_PREFIX} Opportunity ${opportunityId} not found`,
          );

          return;
        }

        this.logger.log(
          `${FRIENDSHIPFAST_CONSTANTS.LOG_PREFIX} Found ${finalInvoices.length} invoices and ${finalExpenses.length} expenses for Opportunity ${opportunityId}`,
        );

        const revenueMicros = finalInvoices.reduce((sum, inv) => {
          const amount = inv.total?.amountMicros ?? inv.totalAmountMicros ?? 0;

          return sum + Number(amount);
        }, 0);

        const expensesMicros = finalExpenses.reduce((sum, exp) => {
          const amount = exp.cost?.amountMicros ?? exp.costAmountMicros ?? 0;

          return sum + Number(amount);
        }, 0);

        const profitMicros = revenueMicros - expensesMicros;
        const marginDecimal =
          revenueMicros > 0 ? profitMicros / revenueMicros : 0;

        const currencyCode =
          opportunity.amount?.currencyCode ||
          FRIENDSHIPFAST_CONSTANTS.DEFAULT_CURRENCY;

        this.logger.log(
          `${FRIENDSHIPFAST_CONSTANTS.LOG_PREFIX} Recalculating Profit for Opportunity ${opportunityId}:`,
        );
        this.logger.log(`   Revenue:  ${revenueMicros / 1000000}`);
        this.logger.log(`   Expenses: ${expensesMicros / 1000000}`);
        this.logger.log(`   Profit:   ${profitMicros / 1000000}`);
        this.logger.log(`   Margin:   ${(marginDecimal * 100).toFixed(2)}%`);

        const profitMicrosString = profitMicros.toString();
        const revenueMicrosString = revenueMicros.toString();
        const expensesMicrosString = expensesMicros.toString();

        this.logger.log(
          `${FRIENDSHIPFAST_CONSTANTS.LOG_PREFIX} Updating Opportunity ${opportunityId} with new totals`,
        );

        // We use a partial object with only the fields we want to update
        // to avoid accidentally clearing other fields like 'name' in the event diff
        await opportunityRepository.update(opportunityId, {
          revenue: {
            amountMicros: revenueMicrosString,
            currencyCode,
          },
          expensesTotal: {
            amountMicros: expensesMicrosString,
            currencyCode,
          },
          profit: {
            amountMicros: profitMicrosString,
            currencyCode,
          },
          profitMargin: marginDecimal,
        });
      },
    );
  }
}
