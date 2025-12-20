import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { WorkspaceEntity } from 'src/engine/core-modules/workspace/workspace.entity';
import { FriendshipFastSequenceEntity } from 'src/modules/friendshipfast/entities/friendshipfast-sequence.entity';
import { AutoNamingService } from 'src/modules/friendshipfast/services/auto-naming.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([FriendshipFastSequenceEntity, WorkspaceEntity]),
  ],
  providers: [AutoNamingService],
  exports: [AutoNamingService],
})
export class AutoNamingModule {}

