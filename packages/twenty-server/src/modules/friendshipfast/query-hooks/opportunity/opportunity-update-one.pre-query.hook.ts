import { Logger } from '@nestjs/common';

import { WorkspaceQueryHook } from 'src/engine/api/graphql/workspace-query-runner/workspace-query-hook/decorators/workspace-query-hook.decorator';
import { type WorkspacePreQueryHookInstance } from 'src/engine/api/graphql/workspace-query-runner/workspace-query-hook/interfaces/workspace-query-hook.interface';
import { type UpdateOneResolverArgs } from 'src/engine/api/graphql/workspace-resolver-builder/interfaces/workspace-resolvers-builder.interface';
import { type AuthContext } from 'src/engine/core-modules/auth/types/auth-context.type';
import { FRIENDSHIPFAST_CONSTANTS } from 'src/modules/friendshipfast/constants/friendshipfast.constants';

@WorkspaceQueryHook(`opportunity.updateOne`)
export class OpportunityUpdateOnePreQueryHook
  implements WorkspacePreQueryHookInstance
{
  private readonly logger = new Logger(OpportunityUpdateOnePreQueryHook.name);

  constructor() {}

  async execute(
    authContext: AuthContext,
    _objectName: string,
    payload: UpdateOneResolverArgs,
  ): Promise<UpdateOneResolverArgs> {
    const workspaceId = authContext.workspace?.id;

    if (!workspaceId) {
      return payload;
    }

    if (payload.data) {
      // Prevent empty name updates from overwriting the auto-generated name
      if (
        'name' in payload.data &&
        (!payload.data.name ||
          (typeof payload.data.name === 'string' &&
            payload.data.name.trim() === ''))
      ) {
        this.logger.log(
          `${FRIENDSHIPFAST_CONSTANTS.LOG_PREFIX} Hook: Blocking empty name update for opportunity ${payload.id} to prevent overwrite.`,
        );
        delete payload.data.name;
      }
    }

    return payload;
  }
}
