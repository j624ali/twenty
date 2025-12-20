import { Logger } from '@nestjs/common';

import { WorkspaceQueryHook } from 'src/engine/api/graphql/workspace-query-runner/workspace-query-hook/decorators/workspace-query-hook.decorator';
import { type WorkspacePostQueryHookInstance } from 'src/engine/api/graphql/workspace-query-runner/workspace-query-hook/interfaces/workspace-query-hook.interface';
import { WorkspaceQueryHookType } from 'src/engine/api/graphql/workspace-query-runner/workspace-query-hook/types/workspace-query-hook.type';
import { type AuthContext } from 'src/engine/core-modules/auth/types/auth-context.type';
import { FRIENDSHIPFAST_CONSTANTS } from 'src/modules/friendshipfast/constants/friendshipfast.constants';
import { ProfitCalculatorService } from 'src/modules/friendshipfast/services/profit-calculator.service';
import { type ExpenseEntity } from 'src/modules/friendshipfast/types/friendshipfast.types';

@WorkspaceQueryHook({
  key: `expense.createOne`,
  type: WorkspaceQueryHookType.POST_HOOK,
})
export class ExpenseCreateOnePostQueryHook
  implements WorkspacePostQueryHookInstance
{
  private readonly logger = new Logger(ExpenseCreateOnePostQueryHook.name);

  constructor(
    private readonly profitCalculatorService: ProfitCalculatorService,
  ) {}

  async execute(
    authContext: AuthContext,
    _objectName: string,
    payload: ExpenseEntity[],
  ): Promise<void> {
    const workspaceId = authContext.workspace?.id;

    if (!workspaceId) {
      return;
    }

    const expense = payload[0];

    if (expense?.orderId) {
      this.logger.log(
        `${FRIENDSHIPFAST_CONSTANTS.LOG_PREFIX} Post-Creation Hook: Triggering synchronous profit calculation for Opportunity ${expense.orderId}`,
      );

      await this.profitCalculatorService.calculate(
        workspaceId,
        expense.orderId,
      );
    }
  }
}

