import { useQuery } from '@apollo/client';
import { useTheme } from '@emotion/react';
import styled from '@emotion/styled';
import { Trans, useLingui } from '@lingui/react/macro';
import { ResponsiveLine } from '@nivo/line';
import { useMemo } from 'react';

import { SettingsPageContainer } from '@/settings/components/SettingsPageContainer';
import { SubMenuTopBarContainer } from '@/ui/layout/page/components/SubMenuTopBarContainer';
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

    type DataPoint = {
      x: string;
      revenue: number;
      expenses: number;
      profit: number;
    };

    const dataPoints: DataPoint[] = report.monthlyData.map(
      (dataPoint: any) => ({
        x: formatMonth(dataPoint.month),
        revenue: Number(dataPoint.revenueMicros) / 1_000_000,
        expenses: Number(dataPoint.expensesMicros) / 1_000_000,
        profit: Number(dataPoint.profitMicros) / 1_000_000,
      }),
    );

    return [
      {
        id: 'Revenue',
        color: theme.color.blue,
        data: dataPoints.map((point: DataPoint) => ({
          x: point.x,
          y: point.revenue,
        })),
      },
      {
        id: 'Expenses',
        color: theme.color.red,
        data: dataPoints.map((point: DataPoint) => ({
          x: point.x,
          y: point.expenses,
        })),
      },
      {
        id: 'Profit',
        color: theme.color.green,
        data: dataPoints.map((point: DataPoint) => ({
          x: point.x,
          y: point.profit,
        })),
      },
    ];
  }, [report, theme]);

  const dateRange = useMemo(() => {
    if (!report?.monthlyData || report.monthlyData.length === 0) return '';
    const months = report.monthlyData;
    const startMonth = formatMonthFull(months[0].month);
    const endMonth = formatMonthFull(months[months.length - 1].month);

    return `${startMonth} – ${endMonth}`;
  }, [report]);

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
                </StyledCard>
                <StyledCard $accentColor={theme.color.red}>
                  <StyledCardLabel>{t`Total Expenses`}</StyledCardLabel>
                  <StyledCardValue>
                    {formatCurrency(report?.totalExpensesMicros || 0)}
                  </StyledCardValue>
                </StyledCard>
                <StyledCard $accentColor={theme.color.green}>
                  <StyledCardLabel>{t`Total Profit`}</StyledCardLabel>
                  <StyledCardValue $color={theme.color.green}>
                    {formatCurrency(report?.totalProfitMicros || 0)}
                  </StyledCardValue>
                </StyledCard>
                <StyledCard $accentColor={theme.color.yellow}>
                  <StyledCardLabel>{t`Profit Margin`}</StyledCardLabel>
                  <StyledCardValue>
                    {((report?.averageMargin || 0) * 100).toFixed(1)}%
                  </StyledCardValue>
                </StyledCard>
              </StyledCardsContainer>

              <StyledChartHeader>
                <H3Title
                  title={t`Monthly Trends`}
                  description={t`Revenue, expenses, and profit over time`}
                />
              </StyledChartHeader>
              <StyledChartContainer>
                {chartData.length > 0 && chartData[0].data.length > 0 ? (
                  <ResponsiveLine
                    data={chartData}
                    margin={{ top: 20, right: 110, bottom: 50, left: 70 }}
                    xScale={{ type: 'point' }}
                    yScale={{
                      type: 'linear',
                      min: 'auto',
                      max: 'auto',
                      stacked: false,
                    }}
                    curve="monotoneX"
                    axisTop={null}
                    axisRight={null}
                    axisBottom={{
                      tickSize: 5,
                      tickPadding: 5,
                      tickRotation: -45,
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
                    colors={[
                      theme.color.blue,
                      theme.color.red,
                      theme.color.green,
                    ]}
                    pointSize={8}
                    pointColor={{ theme: 'background' }}
                    pointBorderWidth={2}
                    pointBorderColor={{ from: 'serieColor' }}
                    enablePointLabel={false}
                    useMesh={true}
                    enableSlices="x"
                    sliceTooltip={({ slice }) => (
                      <div
                        style={{
                          background: theme.background.primary,
                          padding: '9px 12px',
                          border: `1px solid ${theme.border.color.medium}`,
                          borderRadius: theme.border.radius.sm,
                          boxShadow: theme.boxShadow.light,
                        }}
                      >
                        <strong style={{ color: theme.font.color.primary }}>
                          {slice.points[0].data.xFormatted}
                        </strong>
                        {slice.points.map((point) => (
                          <div
                            key={point.id}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '8px',
                              padding: '3px 0',
                              color: theme.font.color.secondary,
                            }}
                          >
                            <div
                              style={{
                                width: 12,
                                height: 12,
                                borderRadius: '50%',
                                backgroundColor: point.color,
                              }}
                            />
                            {point.seriesId}:{' '}
                            {formatCurrency(
                              (point.data.y as number) * 1_000_000,
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                    legends={[
                      {
                        anchor: 'bottom-right',
                        direction: 'column',
                        justify: false,
                        translateX: 100,
                        translateY: 0,
                        itemsSpacing: 4,
                        itemDirection: 'left-to-right',
                        itemWidth: 80,
                        itemHeight: 20,
                        itemOpacity: 0.85,
                        symbolSize: 12,
                        symbolShape: 'circle',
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
                      crosshair: {
                        line: {
                          stroke: theme.font.color.secondary,
                          strokeDasharray: '2 2',
                        },
                      },
                    }}
                  />
                ) : (
                  <StyledNoDataContainer>
                    {t`No data available for the selected period.`}
                  </StyledNoDataContainer>
                )}
              </StyledChartContainer>
            </>
          )}
        </Section>
      </SettingsPageContainer>
    </SubMenuTopBarContainer>
  );
};

