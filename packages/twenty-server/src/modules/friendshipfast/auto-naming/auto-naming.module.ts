import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { WorkspaceEntity } from 'src/engine/core-modules/workspace/workspace.entity';
import { PermissionsModule } from 'src/engine/metadata-modules/permissions/permissions.module';
import { AutoNamingService } from 'src/modules/friendshipfast/auto-naming/auto-naming.service';
import { FriendshipFastSequenceEntity } from 'src/modules/friendshipfast/auto-naming/friendshipfast-sequence.entity';
import { FriendshipFastSequenceResolver } from 'src/modules/friendshipfast/auto-naming/friendshipfast-sequence.resolver';
import { ProfitReportResolver } from 'src/modules/friendshipfast/reports/profit-report.resolver';
import { ProfitReportService } from 'src/modules/friendshipfast/reports/profit-report.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([FriendshipFastSequenceEntity, WorkspaceEntity]),
    PermissionsModule,
  ],
  providers: [
    AutoNamingService,
    FriendshipFastSequenceResolver,
    ProfitReportService,
    ProfitReportResolver,
  ],
  exports: [AutoNamingService],
})
export class AutoNamingModule {}
