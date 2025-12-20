import { Field, Float, ObjectType } from '@nestjs/graphql';

@ObjectType('MonthlyProfitDataPoint')
export class MonthlyProfitDataPoint {
  @Field(() => String)
  month: string;

  @Field(() => String)
  revenueMicros: string;

  @Field(() => String)
  expensesMicros: string;

  @Field(() => String)
  profitMicros: string;
}

@ObjectType('ProfitReportDTO')
export class ProfitReportDTO {
  @Field(() => [MonthlyProfitDataPoint])
  monthlyData: MonthlyProfitDataPoint[];

  @Field(() => String)
  totalRevenueMicros: string;

  @Field(() => String)
  totalExpensesMicros: string;

  @Field(() => String)
  totalProfitMicros: string;

  @Field(() => Float)
  averageMargin: number;
}

