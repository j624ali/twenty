// Types for custom FriendshipFast entities
// These represent the workspace entities for invoices and expenses

export type CurrencyField = {
  amountMicros: number;
  currencyCode: string;
};

export type InvoiceEntity = {
  id: string;
  orderId?: string;
  order?: { id: string };
  total?: CurrencyField;
  totalAmountMicros?: number;
};

export type ExpenseEntity = {
  id: string;
  orderId?: string;
  order?: { id: string };
  cost?: CurrencyField;
  costAmountMicros?: number;
};

export type ProfitCalculationResult = {
  revenueMicros: number;
  expensesMicros: number;
  profitMicros: number;
  marginDecimal: number;
  currencyCode: string;
};


