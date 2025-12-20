import { UseGuards } from '@nestjs/common';
import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';

import { PermissionFlagType } from 'twenty-shared/constants';

import { WorkspaceEntity } from 'src/engine/core-modules/workspace/workspace.entity';
import { AuthWorkspace } from 'src/engine/decorators/auth/auth-workspace.decorator';
import { SettingsPermissionGuard } from 'src/engine/guards/settings-permission.guard';
import { WorkspaceAuthGuard } from 'src/engine/guards/workspace-auth.guard';
import { AutoNamingService } from 'src/modules/friendshipfast/auto-naming/auto-naming.service';
import { FriendshipFastSequenceDTO } from 'src/modules/friendshipfast/auto-naming/dtos/friendshipfast-sequence.dto';
import { UpdateFriendshipFastSequenceInput } from 'src/modules/friendshipfast/auto-naming/dtos/update-friendshipfast-sequence.input';

@Resolver()
@UseGuards(WorkspaceAuthGuard, SettingsPermissionGuard(PermissionFlagType.WORKSPACE))
export class FriendshipFastSequenceResolver {
  constructor(private readonly autoNamingService: AutoNamingService) {}

  @Query(() => [FriendshipFastSequenceDTO])
  async friendshipFastSequences(
    @AuthWorkspace() { id: workspaceId }: WorkspaceEntity,
  ): Promise<FriendshipFastSequenceDTO[]> {
    return this.autoNamingService.findAll(workspaceId);
  }

  @Mutation(() => FriendshipFastSequenceDTO)
  async updateFriendshipFastSequence(
    @AuthWorkspace() { id: workspaceId }: WorkspaceEntity,
    @Args('input') input: UpdateFriendshipFastSequenceInput,
  ): Promise<FriendshipFastSequenceDTO> {
    return this.autoNamingService.upsertSequence(
      workspaceId,
      input.entityType,
      input.currentValue,
    );
  }
}

