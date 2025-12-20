import { Logger } from '@nestjs/common';

import { WorkspaceQueryHook } from 'src/engine/api/graphql/workspace-query-runner/workspace-query-hook/decorators/workspace-query-hook.decorator';
import { type WorkspacePreQueryHookInstance } from 'src/engine/api/graphql/workspace-query-runner/workspace-query-hook/interfaces/workspace-query-hook.interface';
import { type CreateOneResolverArgs } from 'src/engine/api/graphql/workspace-resolver-builder/interfaces/workspace-resolvers-builder.interface';
import { type AuthContext } from 'src/engine/core-modules/auth/types/auth-context.type';
import { AutoNamingService } from 'src/modules/friendshipfast/auto-naming/auto-naming.service';
import { FRIENDSHIPFAST_CONSTANTS } from 'src/modules/friendshipfast/constants/friendshipfast.constants';

@WorkspaceQueryHook(`opportunity.createOne`)
export class OpportunityCreateOnePreQueryHook
  implements WorkspacePreQueryHookInstance
{
  private readonly logger = new Logger(OpportunityCreateOnePreQueryHook.name);

  constructor(
    private readonly autoNamingService: AutoNamingService,
  ) {}

  async execute(
    authContext: AuthContext,
    _objectName: string,
    payload: CreateOneResolverArgs,
  ): Promise<CreateOneResolverArgs> {
    const workspaceId = authContext.workspace?.id;

    if (!workspaceId) {
      return payload;
    }

    const generatedName =
      await this.autoNamingService.generateOpportunityName(workspaceId);

    this.logger.log(
      `${FRIENDSHIPFAST_CONSTANTS.LOG_PREFIX} Creation Hook: Creating new opportunity. Setting name: "${generatedName}"`,
    );

    payload.data.name = generatedName;

    return payload;
  }
}
