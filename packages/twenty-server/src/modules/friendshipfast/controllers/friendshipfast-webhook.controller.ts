import {
    Body,
    Controller,
    Headers,
    Logger,
    Param,
    Post,
    UseFilters,
    UseGuards,
} from '@nestjs/common';

import { NoPermissionGuard } from 'src/engine/guards/no-permission.guard';
import { PublicEndpointGuard } from 'src/engine/guards/public-endpoint.guard';
import { GlobalWorkspaceOrmManager } from 'src/engine/twenty-orm/global-workspace-datasource/global-workspace-orm.manager';
import { buildSystemAuthContext } from 'src/engine/twenty-orm/utils/build-system-auth-context.util';
import { FRIENDSHIPFAST_CONSTANTS } from 'src/modules/friendshipfast/constants/friendshipfast.constants';
import { WooCommerceOrderDto } from 'src/modules/friendshipfast/dtos/woocommerce-order.dto';
import { FriendshipFastExceptionFilter } from 'src/modules/friendshipfast/exceptions/friendshipfast-exception.filter';
import { WooCommerceSignatureGuard } from 'src/modules/friendshipfast/guards/woocommerce-signature.guard';
import { WooCommerceWebhookService } from 'src/modules/friendshipfast/services/woocommerce-webhook.service';

@Controller('webhooks/friendshipfast')
@UseFilters(FriendshipFastExceptionFilter)
export class FriendshipFastWebhookController {
  private readonly logger = new Logger(FriendshipFastWebhookController.name);

  constructor(
    private readonly globalWorkspaceOrmManager: GlobalWorkspaceOrmManager,
    private readonly woocommerceWebhookService: WooCommerceWebhookService,
  ) {}

  @Post(':workspaceId/woocommerce')
  @UseGuards(PublicEndpointGuard, NoPermissionGuard, WooCommerceSignatureGuard)
  async handleWooCommerceWebhook(
    @Param('workspaceId') workspaceId: string,
    @Body() body: WooCommerceOrderDto,
    @Headers() headers: Record<string, string>,
  ) {
    this.logger.log(
      `${FRIENDSHIPFAST_CONSTANTS.LOG_PREFIX} Received WooCommerce webhook for workspace: ${workspaceId}`,
    );

    return await this.woocommerceWebhookService.handleWooCommerceOrder(
      workspaceId,
      body,
      headers,
    );
  }

  @Post(':workspaceId/test-task')
  @UseGuards(PublicEndpointGuard, NoPermissionGuard)
  async createTestTask(
    @Param('workspaceId') workspaceId: string,
    @Body() body: { title: string },
  ) {
    const authContext = buildSystemAuthContext(workspaceId);

    return await this.globalWorkspaceOrmManager.executeInWorkspaceContext(
      authContext,
      async () => {
        const taskRepository =
          await this.globalWorkspaceOrmManager.getRepository(
            workspaceId,
            'task',
            { shouldBypassPermissionChecks: true },
          );

        const task = await taskRepository.save({
          title: body.title || 'Default Title',
          status: 'TODO',
        });

        this.logger.log(
          `${FRIENDSHIPFAST_CONSTANTS.LOG_PREFIX} Created test task: ${task.id}`,
        );

        return { success: true, taskId: task.id };
      },
    );
  }
}
