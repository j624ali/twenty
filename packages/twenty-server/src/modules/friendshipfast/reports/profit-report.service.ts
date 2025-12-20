import { Injectable } from '@nestjs/common';
import { MoreThanOrEqual } from 'typeorm';

import { GlobalWorkspaceOrmManager } from 'src/engine/twenty-orm/global-workspace-datasource/global-workspace-orm.manager';
import { buildSystemAuthContext } from 'src/engine/twenty-orm/utils/build-system-auth-context.util';
import { MonthlyProfitDataPoint, ProfitReportDTO } from 'src/modules/friendshipfast/reports/dtos/profit-report.dto';

@Injectable()
export class ProfitReportService {
  constructor(
    private readonly globalWorkspaceOrmManager: GlobalWorkspaceOrmManager,
  ) {}

  async getProfitReport(workspaceId: string): Promise<ProfitReportDTO> {
    const authContext = buildSystemAuthContext(workspaceId);

    return await this.globalWorkspaceOrmManager.executeInWorkspaceContext(
      authContext,
      async () => {
        const opportunityRepository =
          await this.globalWorkspaceOrmManager.getRepository<any>(
            workspaceId,
            'opportunity',
            { shouldBypassPermissionChecks: true },
          );

        const oneYearAgo = new Date();
        oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
        oneYearAgo.setDate(1);
        oneYearAgo.setHours(0, 0, 0, 0);

        const opportunities = await opportunityRepository.find({
          where: {
            createdAt: MoreThanOrEqual(oneYearAgo),
          },
          order: { createdAt: 'ASC' },
        });

        const monthlyAggregation: Record<string, { revenue: bigint; expenses: bigint; profit: bigint }> = {};

        // Pre-fill last 12 months to ensure no gaps
        const now = new Date();
        for (let i = 0; i < 12; i++) {
          const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
          const monthKey = d.toISOString().substring(0, 7);
          monthlyAggregation[monthKey] = {
            revenue: BigInt(0),
            expenses: BigInt(0),
            profit: BigInt(0),
          };
        }

        opportunities.forEach((opp) => {
          const date = new Date(opp.createdAt);
          const monthKey = date.toISOString().substring(0, 7);

          if (!monthlyAggregation[monthKey]) {
            // If it's older than 12 months but showed up in query for some reason, ignore or add it
            return;
          }

          const revenue = BigInt(opp.revenue?.amountMicros || 0);
          const expenses = BigInt(opp.expensesTotal?.amountMicros || 0);
          const profit = BigInt(opp.profit?.amountMicros || 0);

          monthlyAggregation[monthKey].revenue += revenue;
          monthlyAggregation[monthKey].expenses += expenses;
          monthlyAggregation[monthKey].profit += profit;
        });

        const monthlyData: MonthlyProfitDataPoint[] = Object.entries(monthlyAggregation)
          .sort(([a], [b]) => a.localeCompare(b))
          .map(([month, data]) => ({
            month,
            revenueMicros: data.revenue.toString(),
            expensesMicros: data.expenses.toString(),
            profitMicros: data.profit.toString(),
          }));

        const totalRevenueMicros = monthlyData
          .reduce((sum, d) => sum + BigInt(d.revenueMicros), BigInt(0))
          .toString();
        const totalExpensesMicros = monthlyData
          .reduce((sum, d) => sum + BigInt(d.expensesMicros), BigInt(0))
          .toString();
        const totalProfitMicros = monthlyData
          .reduce((sum, d) => sum + BigInt(d.profitMicros), BigInt(0))
          .toString();

        const revNum = Number(totalRevenueMicros);
        const profitNum = Number(totalProfitMicros);
        const averageMargin = revNum > 0 ? profitNum / revNum : 0;

        return {
          monthlyData,
          totalRevenueMicros,
          totalExpensesMicros,
          totalProfitMicros,
          averageMargin,
        };
      },
    );
  }
}

