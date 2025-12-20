import { gql } from '@apollo/client';

export const GET_PROFIT_REPORT = gql`
  query GetFriendshipFastProfitReport {
    friendshipFastProfitReport {
      monthlyData {
        month
        revenueMicros
        expensesMicros
        profitMicros
      }
      totalRevenueMicros
      totalExpensesMicros
      totalProfitMicros
      averageMargin
    }
  }
`;

