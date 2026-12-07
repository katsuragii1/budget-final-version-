export type AppSection = 'commercial' | 'production';

export type ProductionSubPage =
  | 'investment'
  | 'fixed'
  | 'variable'
  | 'cashflow'
  | 'summary';

export type CurrencyCode = 'DZD' | 'USD' | 'EUR' | 'GBP' | 'CAD' | 'MAD';

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  label: string;
  isSuffix?: boolean;
}

export interface LineItem {
  id: string;
  description: string;
  amount: number;
}

export interface InvestmentItem {
  id: string;
  description: string;
  source: string;
  quantity: number;
  unitPrice: number;
  /** Optional per-item depreciation percentage (null = not specified) */
  depreciationRate: number | null;
}

export type FixedCostCadence = 'monthly' | 'yearly';

export interface FixedCostItem {
  id: string;
  description: string;
  amount: number;
  frequency: number;
  cadence: FixedCostCadence;
}

export interface VariableCostItem {
  id: string;
  description: string;
  unitCost: number;
  quantity: number;
}

export interface CashFlowMonthColumn {
  id: string;
  name: string;
}

export type PaymentCategory = 'operating' | 'capex' | 'tax';

export interface CashFlowSeriesRow {
  id: string;
  label: string;
  isSalesRow?: boolean;
  category?: PaymentCategory;
  /** Map of monthId -> amount */
  values: Record<string, number>;
}

export interface ComputedMonthSummary {
  id: string;
  name: string;
  totalReceipts: number;
  totalPayments: number;
  cashFlow: number;
  openingBalance: number;
  closingBalance: number;
}

export type DepreciationMode = 'global' | 'per-item';

export interface IncomeStatementExpenseLine {
  id: string;
  label: string;
  amount: number;
}

export interface ForecastIncomeStatementData {
  ventureTitle: string;
  monthCount: number;
  salesRevenue: number;
  operatingExpenses: IncomeStatementExpenseLine[];
  depreciationMode: DepreciationMode;
  depreciationPercent: number;
  depreciationAmount: number;
  totalInvestmentCost: number;
  perItemDepreciationCount: number;
  totalExpenses: number;
  operatingProfit: number;
  taxAmount: number;
  hasCashFlowTaxRows: boolean;
  netProfit: number;
  drawingsDividends: number;
  retainedProfit: number;
}

export interface BudgetWorkspaceState {
  currency: CurrencyCode;
  commercialItems: LineItem[];
  investmentItems: InvestmentItem[];
  fixedCostItems: FixedCostItem[];
  variableCostItems: VariableCostItem[];
  cashFlowDescription: string;
  cashFlowOpeningBalance: number;
  cashFlowMonths: CashFlowMonthColumn[];
  receiptRows: CashFlowSeriesRow[];
  paymentRows: CashFlowSeriesRow[];
  ventureTitle: string;
  depreciationMode: DepreciationMode;
  depreciationPercent: number;
  taxAmount: number;
  drawingsDividends: number;
}
