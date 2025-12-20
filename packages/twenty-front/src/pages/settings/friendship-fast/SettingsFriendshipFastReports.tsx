import { useQuery } from '@apollo/client';
import { useTheme } from '@emotion/react';
import styled from '@emotion/styled';
import { Trans, useLingui } from '@lingui/react/macro';
import { ResponsiveBar } from '@nivo/bar';
import { useMemo } from 'react';
import { IconArrowDown, IconArrowUp } from 'twenty-ui/display';

import { SettingsPageContainer } from '@/settings/components/SettingsPageContainer';
import { SubMenuTopBarContainer } from '@/ui/layout/page/components/SubMenuTopBarContainer';
import { Table } from '@/ui/layout/table/components/Table';
import { TableBody } from '@/ui/layout/table/components/TableBody';
import { TableCell } from '@/ui/layout/table/components/TableCell';
import { TableHeader } from '@/ui/layout/table/components/TableHeader';
import { TableRow } from '@/ui/layout/table/components/TableRow';
import { SettingsPath } from 'twenty-shared/types';
import { getSettingsPath } from 'twenty-shared/utils';
import { H2Title, H3Title } from 'twenty-ui/display';
import { Section } from 'twenty-ui/layout';

import { GET_PROFIT_REPORT } from './graphql/queries/getProfitReport';

const StyledCardsContainer = styled.div`
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: ${({ theme }) => theme.spacing(4)};
  margin-bottom: ${({ theme }) => theme.spacing(6)};
  margin-top: ${({ theme }) => theme.spacing(4)};

  @media (max-width: 1200px) {
    grid-template-columns: repeat(2, 1fr);
  }

  @media (max-width: 600px) {
    grid-template-columns: 1fr;
  }
`;

const StyledCard = styled.div<{ $accentColor?: string }>`
  background-color: ${({ theme }) => theme.background.secondary};
  border: 1px solid ${({ theme }) => theme.border.color.medium};
  border-radius: ${({ theme }) => theme.border.radius.md};
  padding: ${({ theme }) => theme.spacing(4)};
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing(2)};
  border-left: 3px solid
    ${({ theme, $accentColor }) => $accentColor || theme.border.color.medium};
`;

const StyledCardValue = styled.div<{ $color?: string }>`
  font-size: ${({ theme }) => theme.font.size.xl};
  font-weight: ${({ theme }) => theme.font.weight.semiBold};
  color: ${({ theme, $color }) => $color || theme.font.color.primary};
`;

const StyledCardLabel = styled.div`
  font-size: ${({ theme }) => theme.font.size.sm};
  color: ${({ theme }) => theme.font.color.tertiary};
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

const StyledTrend = styled.div<{ $isPositive: boolean }>`
  font-size: ${({ theme }) => theme.font.size.xs};
  color: ${({ theme, $isPositive }) =>
    $isPositive ? theme.color.green : theme.color.red};
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing(0.5)};
  font-weight: ${({ theme }) => theme.font.weight.medium};
  margin-top: ${({ theme }) => theme.spacing(1)};
`;

const StyledChartContainer = styled.div`
  background-color: ${({ theme }) => theme.background.secondary};
  border: 1px solid ${({ theme }) => theme.border.color.medium};
  border-radius: ${({ theme }) => theme.border.radius.md};
  height: 350px;
  padding: ${({ theme }) => theme.spacing(4)};
  padding-top: ${({ theme }) => theme.spacing(6)};
`;

const StyledChartHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: ${({ theme }) => theme.spacing(2)};
`;

const StyledNoDataContainer = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100%;
  color: ${({ theme }) => theme.font.color.tertiary};
`;

const StyledLoadingContainer = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  height: 200px;
  color: ${({ theme }) => theme.font.color.tertiary};
`;

const formatCurrency = (micros: string | number) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Number(micros) / 1_000_000);
};

const formatMonth = (monthStr: string) => {
  const [year, month] = monthStr.split('-');
  const date = new Date(parseInt(year), parseInt(month) - 1);

  return date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
};

const formatMonthFull = (monthStr: string) => {
  const [year, month] = monthStr.split('-');
  const date = new Date(parseInt(year), parseInt(month) - 1);

  return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
};

export const SettingsFriendshipFastReports = () => {
  const { t } = useLingui();
  const theme = useTheme();

  const { data, loading, error } = useQuery(GET_PROFIT_REPORT);

  const report = data?.friendshipFastProfitReport;

  const chartData = useMemo(() => {
    if (!report?.monthlyData) return [];

    return report.monthlyData.map((dataPoint: any) => {
      const revenue = Number(dataPoint.revenueMicros);
      const profit = Number(dataPoint.profitMicros);
      const margin = revenue !== 0 ? (profit / revenue) * 100 : 0;

      return {
        month: formatMonth(dataPoint.month),
        monthFull: formatMonthFull(dataPoint.month),
        Revenue: revenue / 1_000_000,
        Expenses: Number(dataPoint.expensesMicros) / 1_000_000,
        Profit: profit / 1_000_000,
        margin: margin,
        revenueMicros: dataPoint.revenueMicros,
        expensesMicros: dataPoint.expensesMicros,
        profitMicros: dataPoint.profitMicros,
      };
    });
  }, [report]);

  const dateRange = useMemo(() => {
    if (!report?.monthlyData || report.monthlyData.length === 0) return '';
    const months = report.monthlyData;
    const startMonth = formatMonthFull(months[0].month);
    const endMonth = formatMonthFull(months[months.length - 1].month);

    return `${startMonth} – ${endMonth}`;
  }, [report]);

  const trends = useMemo(() => {
    if (!report?.monthlyData || report.monthlyData.length < 2) return null;

    const last = report.monthlyData[report.monthlyData.length - 1];
    const prev = report.monthlyData[report.monthlyData.length - 2];

    const calculateTrend = (current: string, previous: string) => {
      const c = Number(current);
      const p = Number(previous);
      if (p === 0) return 0;
      return ((c - p) / Math.abs(p)) * 100;
    };

    return {
      revenue: calculateTrend(last.revenueMicros, prev.revenueMicros),
      expenses: calculateTrend(last.expensesMicros, prev.expensesMicros),
      profit: calculateTrend(last.profitMicros, prev.profitMicros),
    };
  }, [report]);

  const tableGridColumns = '1.5fr 1fr 1fr 1fr 0.8fr';

  return (
    <SubMenuTopBarContainer
      title={t`Reports`}
      links={[
        {
          children: <Trans>Workspace</Trans>,
          href: getSettingsPath(SettingsPath.Workspace),
        },
        {
          children: t`Friendship Fast`,
          href: getSettingsPath(SettingsPath.FriendshipFast),
        },
        { children: t`Reports` },
      ]}
    >
      <SettingsPageContainer>
        <Section>
          <H2Title
            title={t`Profit Report`}
            description={
              dateRange
                ? t`Financial overview for ${dateRange}`
                : t`Financial overview for the last 12 months`
            }
          />

          {loading ? (
            <StyledLoadingContainer>
              {t`Loading report...`}
            </StyledLoadingContainer>
          ) : error ? (
            <StyledLoadingContainer>
              {t`Error loading report: ${error.message}`}
            </StyledLoadingContainer>
          ) : (
            <>
              <StyledCardsContainer>
                <StyledCard $accentColor={theme.color.blue}>
                  <StyledCardLabel>{t`Total Revenue`}</StyledCardLabel>
                  <StyledCardValue>
                    {formatCurrency(report?.totalRevenueMicros || 0)}
                  </StyledCardValue>
                  {trends && trends.revenue !== 0 && (
                    <StyledTrend $isPositive={trends.revenue > 0}>
                      {trends.revenue > 0 ? (
                        <IconArrowUp size={14} />
                      ) : (
                        <IconArrowDown size={14} />
                      )}
                      {Math.abs(trends.revenue).toFixed(1)}% {t`vs last month`}
                    </StyledTrend>
                  )}
                </StyledCard>
                <StyledCard $accentColor={theme.color.red}>
                  <StyledCardLabel>{t`Total Expenses`}</StyledCardLabel>
                  <StyledCardValue>
                    {formatCurrency(report?.totalExpensesMicros || 0)}
                  </StyledCardValue>
                  {trends && trends.expenses !== 0 && (
                    <StyledTrend $isPositive={trends.expenses < 0}>
                      {trends.expenses > 0 ? (
                        <IconArrowUp size={14} />
                      ) : (
                        <IconArrowDown size={14} />
                      )}
                      {Math.abs(trends.expenses).toFixed(1)}% {t`vs last month`}
                    </StyledTrend>
                  )}
                </StyledCard>
                <StyledCard $accentColor={theme.color.green}>
                  <StyledCardLabel>{t`Total Profit`}</StyledCardLabel>
                  <StyledCardValue $color={theme.color.green}>
                    {formatCurrency(report?.totalProfitMicros || 0)}
                  </StyledCardValue>
                  {trends && trends.profit !== 0 && (
                    <StyledTrend $isPositive={trends.profit > 0}>
                      {trends.profit > 0 ? (
                        <IconArrowUp size={14} />
                      ) : (
                        <IconArrowDown size={14} />
                      )}
                      {Math.abs(trends.profit).toFixed(1)}% {t`vs last month`}
                    </StyledTrend>
                  )}
                </StyledCard>
                <StyledCard $accentColor={theme.color.yellow}>
                  <StyledCardLabel>{t`Profit Margin`}</StyledCardLabel>
                  <StyledCardValue>
                    {(Number.isFinite(report?.averageMargin)
                      ? (report.averageMargin || 0) * 100
                      : 0
                    ).toFixed(1)}
                    %
                  </StyledCardValue>
                </StyledCard>
              </StyledCardsContainer>

              <StyledChartHeader>
                <H3Title
                  title={t`Monthly Performance`}
                  description={t`Comparison of revenue, expenses, and profit`}
                />
              </StyledChartHeader>
              <StyledChartContainer>
                {chartData.length > 0 ? (
                  <ResponsiveBar
                    data={chartData}
                    keys={['Revenue', 'Expenses', 'Profit']}
                    indexBy="month"
                    margin={{ top: 20, right: 130, bottom: 50, left: 70 }}
                    padding={0.3}
                    groupMode="grouped"
                    valueScale={{ type: 'linear' }}
                    indexScale={{ type: 'band', round: true }}
                    colors={[theme.color.blue, theme.color.red, theme.color.green]}
                    borderRadius={2}
                    axisTop={null}
                    axisRight={null}
                    axisBottom={{
                      tickSize: 5,
                      tickPadding: 5,
                      tickRotation: -45,
                      legend: '',
                      legendPosition: 'middle',
                      legendOffset: 32,
                    }}
                    axisLeft={{
                      tickSize: 5,
                      tickPadding: 5,
                      tickRotation: 0,
                      format: (value) =>
                        new Intl.NumberFormat('en-US', {
                          style: 'currency',
                          currency: 'USD',
                          notation: 'compact',
                          maximumFractionDigits: 0,
                        }).format(value),
                    }}
                    labelSkipWidth={12}
                    labelSkipHeight={12}
                    labelTextColor={{
                      from: 'color',
                      modifiers: [['darker', 1.6]],
                    }}
                    legends={[
                      {
                        dataFrom: 'keys',
                        anchor: 'bottom-right',
                        direction: 'column',
                        justify: false,
                        translateX: 120,
                        translateY: 0,
                        itemsSpacing: 2,
                        itemWidth: 100,
                        itemHeight: 20,
                        itemDirection: 'left-to-right',
                        itemOpacity: 0.85,
                        symbolSize: 20,
                        effects: [
                          {
                            on: 'hover',
                            style: {
                              itemOpacity: 1,
                            },
                          },
                        ],
                      },
                    ]}
                    role="application"
                    ariaLabel="Nivo bar chart demo"
                    barAriaLabel={(e) =>
                      e.id + ': ' + e.formattedValue + ' in month: ' + e.indexValue
                    }
                    theme={{
                      text: {
                        fill: theme.font.color.tertiary,
                        fontSize: 11,
                        fontFamily: theme.font.family,
                      },
                      axis: {
                        domain: {
                          line: {
                            stroke: theme.border.color.medium,
                          },
                        },
                        ticks: {
                          line: {
                            stroke: theme.border.color.medium,
                          },
                          text: {
                            fill: theme.font.color.tertiary,
                          },
                        },
                      },
                      grid: {
                        line: {
                          stroke: theme.border.color.light,
                        },
                      },
                    }}
                    tooltip={({ id, value, color, indexValue }) => (
                      <div
                        style={{
                          padding: '12px',
                          color: theme.font.color.primary,
                          background: theme.background.primary,
                          border: `1px solid ${theme.border.color.medium}`,
                          borderRadius: theme.border.radius.sm,
                          boxShadow: theme.boxShadow.light,
                        }}
                      >
                        <strong style={{ display: 'block', marginBottom: '4px' }}>
                          {indexValue}
                        </strong>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <div
                            style={{
                              width: '12px',
                              height: '12px',
                              backgroundColor: color,
                              borderRadius: '2px',
                            }}
                          />
                          <span>
                            {id}: {formatCurrency(Number(value) * 1_000_000)}
                          </span>
                        </div>
                      </div>
                    )}
                  />
                ) : (
                  <StyledNoDataContainer>
                    {t`No data available for the selected period.`}
                  </StyledNoDataContainer>
                )}
              </StyledChartContainer>

              <div style={{ marginTop: theme.spacing(8) }}>
                <H3Title
                  title={t`Detailed Breakdown`}
                  description={t`Monthly financial data in tabular format`}
                />
                <Table style={{ marginTop: theme.spacing(4) }}>
                  <TableRow gridAutoColumns={tableGridColumns}>
                    <TableHeader>{t`Month`}</TableHeader>
                    <TableHeader align="right">{t`Revenue`}</TableHeader>
                    <TableHeader align="right">{t`Expenses`}</TableHeader>
                    <TableHeader align="right">{t`Profit`}</TableHeader>
                    <TableHeader align="right">{t`Margin`}</TableHeader>
                  </TableRow>
                  <TableBody>
                    {[...chartData].reverse().map((row) => (
                      <TableRow key={row.month} gridAutoColumns={tableGridColumns}>
                        <TableCell color={theme.font.color.primary}>
                          {row.monthFull}
                        </TableCell>
                        <TableCell align="right">
                          {formatCurrency(row.revenueMicros)}
                        </TableCell>
                        <TableCell align="right">
                          {formatCurrency(row.expensesMicros)}
                        </TableCell>
                        <TableCell
                          align="right"
                          color={
                            row.profitMicros >= 0
                              ? theme.color.green
                              : theme.color.red
                          }
                        >
                          {formatCurrency(row.profitMicros)}
                        </TableCell>
                        <TableCell align="right">
                          {row.margin.toFixed(1)}%
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </>
          )}
        </Section>
      </SettingsPageContainer>
    </SubMenuTopBarContainer>
  );
};


