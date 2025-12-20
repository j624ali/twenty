import { UseGuards } from '@nestjs/common';
import { Query, Resolver } from '@nestjs/graphql';

import { PermissionFlagType } from 'twenty-shared/constants';

import { WorkspaceEntity } from 'src/engine/core-modules/workspace/workspace.entity';
import { AuthWorkspace } from 'src/engine/decorators/auth/auth-workspace.decorator';
import { SettingsPermissionGuard } from 'src/engine/guards/settings-permission.guard';
import { WorkspaceAuthGuard } from 'src/engine/guards/workspace-auth.guard';
import { ProfitReportDTO } from 'src/modules/friendshipfast/reports/dtos/profit-report.dto';
import { ProfitReportService } from 'src/modules/friendshipfast/reports/profit-report.service';

@Resolver()
@UseGuards(WorkspaceAuthGuard, SettingsPermissionGuard(PermissionFlagType.WORKSPACE))
export class ProfitReportResolver {
  constructor(private readonly profitReportService: ProfitReportService) {}

  @Query(() => ProfitReportDTO)
  async friendshipFastProfitReport(
    @AuthWorkspace() { id: workspaceId }: WorkspaceEntity,
  ): Promise<ProfitReportDTO> {
    return this.profitReportService.getProfitReport(workspaceId);
  }
}

