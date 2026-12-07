import {
  BudgetWorkspaceState,
  CashFlowMonthColumn,
  CurrencyConfig,
} from '../types/budget';

export const CURRENCIES: CurrencyConfig[] = [
  { code: 'DZD', symbol: 'DZD', label: 'DZD (Algerian Dinar)', isSuffix: true },
  { code: 'EUR', symbol: '€', label: 'EUR (€)' },
  { code: 'USD', symbol: '$', label: 'USD ($)' },
  { code: 'GBP', symbol: '£', label: 'GBP (£)' },
  { code: 'CAD', symbol: 'CA$', label: 'CAD (CA$)' },
  { code: 'MAD', symbol: 'MAD', label: 'MAD (DH)', isSuffix: true },
];

export function createCashFlowMonth(monthNumber: number): CashFlowMonthColumn {
  return {
    id: `m-${monthNumber}-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    name: `Month ${monthNumber}`,
  };
}

export const DEFAULT_WORKSPACE_STATE: BudgetWorkspaceState = {
  currency: 'DZD',
  commercialItems: [],
  investmentItems: [],
  fixedCostItems: [],
  variableCostItems: [],
  cashFlowDescription: '',
  cashFlowOpeningBalance: 0,
  cashFlowMonths: [
    { id: 'm-1', name: 'Month 1' },
    { id: 'm-2', name: 'Month 2' },
    { id: 'm-3', name: 'Month 3' },
    { id: 'm-4', name: 'Month 4' },
    { id: 'm-5', name: 'Month 5' },
    { id: 'm-6', name: 'Month 6' },
  ],
  receiptRows: [
    { id: 'rec-sales', label: 'Sales - cash', isSalesRow: true, values: {} },
    { id: 'rec-debtors', label: 'Sales - debtors', values: {} },
    { id: 'rec-cash', label: 'Cash introduced', values: {} },
    { id: 'rec-loan', label: 'Bank loan / Funding', values: {} },
  ],
  paymentRows: [],
  ventureTitle: '',
  depreciationMode: 'global',
  depreciationPercent: 10,
  taxAmount: 0,
  drawingsDividends: 0,
};
