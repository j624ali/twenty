import { Logger } from '@nestjs/common';

import { WorkspaceQueryHook } from 'src/engine/api/graphql/workspace-query-runner/workspace-query-hook/decorators/workspace-query-hook.decorator';
import { type WorkspacePostQueryHookInstance } from 'src/engine/api/graphql/workspace-query-runner/workspace-query-hook/interfaces/workspace-query-hook.interface';
import { WorkspaceQueryHookType } from 'src/engine/api/graphql/workspace-query-runner/workspace-query-hook/types/workspace-query-hook.type';
import { type AuthContext } from 'src/engine/core-modules/auth/types/auth-context.type';
import { FRIENDSHIPFAST_CONSTANTS } from 'src/modules/friendshipfast/constants/friendshipfast.constants';
import { ProfitCalculatorService } from 'src/modules/friendshipfast/services/profit-calculator.service';
import { type InvoiceEntity } from 'src/modules/friendshipfast/types/friendshipfast.types';

@WorkspaceQueryHook({
  key: `invoice.createOne`,
  type: WorkspaceQueryHookType.POST_HOOK,
})
export class InvoiceCreateOnePostQueryHook
  implements WorkspacePostQueryHookInstance
{
  private readonly logger = new Logger(InvoiceCreateOnePostQueryHook.name);

  constructor(
    private readonly profitCalculatorService: ProfitCalculatorService,
  ) {}

  async execute(
    authContext: AuthContext,
    _objectName: string,
    payload: InvoiceEntity[],
  ): Promise<void> {
    const workspaceId = authContext.workspace?.id;

    if (!workspaceId) {
      return;
    }

    const invoice = payload[0];

    if (invoice?.orderId) {
      this.logger.log(
        `${FRIENDSHIPFAST_CONSTANTS.LOG_PREFIX} Post-Creation Hook: Triggering synchronous profit calculation for Opportunity ${invoice.orderId}`,
      );

      await this.profitCalculatorService.calculate(
        workspaceId,
        invoice.orderId,
      );
    }
  }
}

