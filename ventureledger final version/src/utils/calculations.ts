import {
  CashFlowMonthColumn,
  CashFlowSeriesRow,
  ComputedMonthSummary,
  CurrencyCode,
  DepreciationMode,
  FixedCostItem,
  ForecastIncomeStatementData,
  IncomeStatementExpenseLine,
  InvestmentItem,
  LineItem,
  VariableCostItem,
} from '../types/budget';

export function sanitizeNumber(value: number): number {
  if (!Number.isFinite(value) || Number.isNaN(value)) return 0;
  return Math.max(0, value);
}

export function sanitizeSignedNumber(value: number): number {
  if (!Number.isFinite(value) || Number.isNaN(value)) return 0;
  return value;
}

export function formatCurrency(amount: number, currency: CurrencyCode, showSign = false): string {
  const absVal = Math.abs(amount);
  const formattedNumber = absVal.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  const sign = amount < -0.004 ? '-' : showSign && amount > 0.004 ? '+' : '';

  if (currency === 'DZD') {
    return `${sign}${formattedNumber} DZD`;
  }
  if (currency === 'MAD') {
    return `${sign}${formattedNumber} MAD`;
  }

  const prefixMap: Record<Exclude<CurrencyCode, 'DZD' | 'MAD'>, string> = {
    USD: '$',
    EUR: '€',
    GBP: '£',
    CAD: 'CA$',
  };

  const prefix = prefixMap[currency] ?? '$';
  return `${sign}${prefix}${formattedNumber}`;
}

export function formatPlainNumber(amount: number): string {
  const absVal = Math.abs(amount);
  const formatted = absVal.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return amount < -0.004 ? `-${formatted}` : formatted;
}

export function sumLineItems(items: LineItem[]): number {
  return items.reduce((acc, item) => acc + sanitizeNumber(item.amount), 0);
}

export function getInvestmentLineTotal(item: InvestmentItem): number {
  return sanitizeNumber(item.quantity) * sanitizeNumber(item.unitPrice);
}

export function getInvestmentLineDepreciation(item: InvestmentItem): number {
  if (item.depreciationRate === null || item.depreciationRate === undefined) {
    return 0;
  }
  return getInvestmentLineTotal(item) * (sanitizeNumber(item.depreciationRate) / 100);
}

export function sumInvestmentItems(items: InvestmentItem[]): number {
  return items.reduce((acc, item) => acc + getInvestmentLineTotal(item), 0);
}

export function sumPerItemDepreciation(items: InvestmentItem[]): number {
  return items.reduce((acc, item) => acc + getInvestmentLineDepreciation(item), 0);
}

export function getFixedCostMonthlyAmount(item: FixedCostItem): number {
  const base = sanitizeNumber(item.amount) * sanitizeNumber(item.frequency);
  return item.cadence === 'yearly' ? base / 12 : base;
}

export function sumFixedCostItems(items: FixedCostItem[]): number {
  return items.reduce((acc, item) => acc + getFixedCostMonthlyAmount(item), 0);
}

export function getVariableCostLineTotal(item: VariableCostItem): number {
  return sanitizeNumber(item.unitCost) * sanitizeNumber(item.quantity);
}

export function sumVariableCostItems(items: VariableCostItem[]): number {
  return items.reduce((acc, item) => acc + getVariableCostLineTotal(item), 0);
}

export function getSeriesRowTotal(
  row: CashFlowSeriesRow,
  months: CashFlowMonthColumn[]
): number {
  return months.reduce((acc, m) => acc + sanitizeNumber(row.values[m.id] ?? 0), 0);
}

export function computeMatrixCashFlow(
  months: CashFlowMonthColumn[],
  receiptRows: CashFlowSeriesRow[],
  paymentRows: CashFlowSeriesRow[],
  initialOpeningBalance: number
): {
  monthSummaries: ComputedMonthSummary[];
  totalReceiptsAll: number;
  totalPaymentsAll: number;
  totalCashFlowAll: number;
  finalClosingBalance: number;
} {
  let runningOpening = sanitizeSignedNumber(initialOpeningBalance);

  const monthSummaries: ComputedMonthSummary[] = months.map((month) => {
    const receiptsSum = receiptRows.reduce(
      (acc, row) => acc + sanitizeNumber(row.values[month.id] ?? 0),
      0
    );

    const paymentsSum = paymentRows.reduce(
      (acc, row) => acc + sanitizeNumber(row.values[month.id] ?? 0),
      0
    );

    const cashFlow = receiptsSum - paymentsSum;
    const openingBalance = runningOpening;
    const closingBalance = openingBalance + receiptsSum - paymentsSum;
    runningOpening = closingBalance;

    return {
      id: month.id,
      name: month.name,
      totalReceipts: receiptsSum,
      totalPayments: paymentsSum,
      cashFlow,
      openingBalance,
      closingBalance,
    };
  });

  const totalReceiptsAll = monthSummaries.reduce((acc, m) => acc + m.totalReceipts, 0);
  const totalPaymentsAll = monthSummaries.reduce((acc, m) => acc + m.totalPayments, 0);
  const totalCashFlowAll = totalReceiptsAll - totalPaymentsAll;
  const finalClosingBalance =
    monthSummaries.length > 0
      ? monthSummaries[monthSummaries.length - 1].closingBalance
      : sanitizeSignedNumber(initialOpeningBalance);

  return {
    monthSummaries,
    totalReceiptsAll,
    totalPaymentsAll,
    totalCashFlowAll,
    finalClosingBalance,
  };
}

export function computeForecastIncomeStatement(
  ventureTitle: string,
  months: CashFlowMonthColumn[],
  receiptRows: CashFlowSeriesRow[],
  paymentRows: CashFlowSeriesRow[],
  investmentItems: InvestmentItem[],
  fixedCostItems: FixedCostItem[],
  variableCostItems: VariableCostItem[],
  depreciationMode: DepreciationMode,
  depreciationPercent: number,
  manualTaxAmount: number,
  drawingsDividends: number
): ForecastIncomeStatementData {
  const monthCount = months.length;

  const salesRevenue = receiptRows
    .filter(
      (r) =>
        r.isSalesRow ||
        r.id === 'rec-debtors' ||
        r.label.toLowerCase().includes('sales')
    )
    .reduce((acc, r) => acc + getSeriesRowTotal(r, months), 0);

  const operatingPaymentRows = paymentRows.filter(
    (r) => (r.category ?? 'operating') === 'operating'
  );
  const taxPaymentRows = paymentRows.filter((r) => r.category === 'tax');

  const operatingExpenses: IncomeStatementExpenseLine[] = [];

  if (operatingPaymentRows.length > 0) {
    operatingPaymentRows.forEach((row) => {
      operatingExpenses.push({
        id: `op-pay-${row.id}`,
        label: row.label || 'Operating payment',
        amount: getSeriesRowTotal(row, months),
      });
    });
  } else {
    // Fallback to Fixed & Variable cost tables if user hasn't entered Cash Flow operating payments yet
    fixedCostItems.forEach((item) => {
      operatingExpenses.push({
        id: `op-fix-${item.id}`,
        label: item.description || 'Fixed expense',
        amount: getFixedCostMonthlyAmount(item) * monthCount,
      });
    });

    const monthlyVariableTotal = sumVariableCostItems(variableCostItems);
    if (variableCostItems.length > 0 || monthlyVariableTotal > 0) {
      operatingExpenses.push({
        id: 'op-var-total',
        label: `Variable costs (${monthCount} mo)`,
        amount: monthlyVariableTotal * monthCount,
      });
    }
  }

  const totalInvestmentCost = sumInvestmentItems(investmentItems);
  const perItemDepreciationCount = investmentItems.filter(
    (i) => i.depreciationRate !== null && i.depreciationRate !== undefined && i.depreciationRate > 0
  ).length;

  const safeDepPct = sanitizeNumber(depreciationPercent);
  const depreciationAmount =
    depreciationMode === 'per-item'
      ? sumPerItemDepreciation(investmentItems)
      : totalInvestmentCost * (safeDepPct / 100);

  const operatingExpensesSum = operatingExpenses.reduce((acc, e) => acc + e.amount, 0);
  const totalExpenses = operatingExpensesSum + depreciationAmount;
  const operatingProfit = salesRevenue - totalExpenses;

  const hasCashFlowTaxRows = taxPaymentRows.length > 0;
  const cashFlowTaxTotal = taxPaymentRows.reduce(
    (acc, row) => acc + getSeriesRowTotal(row, months),
    0
  );
  const taxAmount = hasCashFlowTaxRows ? cashFlowTaxTotal : sanitizeNumber(manualTaxAmount);

  const netProfit = operatingProfit - taxAmount;
  const safeDrawings = sanitizeNumber(drawingsDividends);
  const retainedProfit = netProfit - safeDrawings;

  return {
    ventureTitle,
    monthCount,
    salesRevenue,
    operatingExpenses,
    depreciationMode,
    depreciationPercent: safeDepPct,
    depreciationAmount,
    totalInvestmentCost,
    perItemDepreciationCount,
    totalExpenses,
    operatingProfit,
    taxAmount,
    hasCashFlowTaxRows,
    netProfit,
    drawingsDividends: safeDrawings,
    retainedProfit,
  };
}

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function generateCommercialCsv(items: LineItem[], currency: CurrencyCode): string {
  const lines = [
    ['Section', 'Commercial Budget (Trading / Retail)'],
    ['Currency', currency],
    [],
    ['Description', 'Total'],
    ...items.map((item) => [item.description || 'Untitled Item', item.amount.toFixed(2)]),
    ['Grand Total', sumLineItems(items).toFixed(2)],
  ];
  return lines.map((row) => row.map(escapeCsvCell).join(',')).join('\n');
}

export function generateProductionCsv(
  investmentItems: InvestmentItem[],
  fixedCostItems: FixedCostItem[],
  variableCostItems: VariableCostItem[],
  cashFlowDescription: string,
  months: CashFlowMonthColumn[],
  receiptRows: CashFlowSeriesRow[],
  paymentRows: CashFlowSeriesRow[],
  monthSummaries: ComputedMonthSummary[],
  totalReceiptsAll: number,
  totalPaymentsAll: number,
  totalCashFlowAll: number,
  incomeStatement: ForecastIncomeStatementData,
  currency: CurrencyCode
): string {
  const totalInvestment = sumInvestmentItems(investmentItems);
  const monthlyFixed = sumFixedCostItems(fixedCostItems);
  const monthlyVariable = sumVariableCostItems(variableCostItems);

  const lines: (string | number)[][] = [
    ['Section', 'Small Production Budget (Manufacturing / Service)'],
    ['Currency', currency],
    [],
    ['1. Investment Funds Table'],
    ['Description', 'Source', 'Quantity', 'Unit Price', 'Total (Qty x Unit Price)', 'Depr. Rate (%)'],
    ...investmentItems.map((i) => [
      i.description || 'Untitled',
      i.source || '',
      i.quantity,
      i.unitPrice.toFixed(2),
      getInvestmentLineTotal(i).toFixed(2),
      i.depreciationRate !== null && i.depreciationRate !== undefined ? i.depreciationRate : '',
    ]),
    ['Total Investment Funds', '', '', '', totalInvestment.toFixed(2), ''],
    [],
    ['2. Fixed Costs Table'],
    ['Description', 'Amount per Payment', 'Frequency', 'Cadence', 'Monthly Cost'],
    ...fixedCostItems.map((i) => [
      i.description || 'Untitled',
      i.amount.toFixed(2),
      i.frequency,
      i.cadence === 'yearly' ? 'times / year' : 'times / month',
      getFixedCostMonthlyAmount(i).toFixed(2),
    ]),
    ['Total Monthly Fixed Costs', '', '', '', monthlyFixed.toFixed(2)],
    [],
    ['3. Variable Costs Table'],
    ['Description', 'Unit Cost', 'Quantity / Month', 'Monthly Total'],
    ...variableCostItems.map((i) => [
      i.description || 'Untitled',
      i.unitCost.toFixed(2),
      i.quantity,
      getVariableCostLineTotal(i).toFixed(2),
    ]),
    ['Total Monthly Variable Costs', '', '', monthlyVariable.toFixed(2)],
    [],
    ['4. Cash Flow Sheet', cashFlowDescription || ''],
    ['Month', ...months.map((m) => m.name), `Total (${currency})`],
    ['RECEIPTS'],
    ...receiptRows.map((row) => [
      row.label || 'Receipt',
      ...months.map((m) => sanitizeNumber(row.values[m.id] ?? 0).toFixed(2)),
      getSeriesRowTotal(row, months).toFixed(2),
    ]),
    ['TOTAL (A)', ...monthSummaries.map((m) => m.totalReceipts.toFixed(2)), totalReceiptsAll.toFixed(2)],
    ['PAYMENTS'],
    ...paymentRows.map((row) => [
      `${row.label || 'Payment'} (${row.category ?? 'operating'})`,
      ...months.map((m) => sanitizeNumber(row.values[m.id] ?? 0).toFixed(2)),
      getSeriesRowTotal(row, months).toFixed(2),
    ]),
    ['TOTAL (B)', ...monthSummaries.map((m) => m.totalPayments.toFixed(2)), totalPaymentsAll.toFixed(2)],
    ['CASH BALANCES'],
    ['Cash flow (A) - (B)', ...monthSummaries.map((m) => m.cashFlow.toFixed(2)), totalCashFlowAll.toFixed(2)],
    ['Opening balance', ...monthSummaries.map((m) => m.openingBalance.toFixed(2)), ''],
    ['Closing balance', ...monthSummaries.map((m) => m.closingBalance.toFixed(2)), ''],
    [],
    ['5. Forecast Income Statement', incomeStatement.ventureTitle || ''],
    ['Sales revenue', incomeStatement.salesRevenue.toFixed(2)],
    ['Operating expenses'],
    ...incomeStatement.operatingExpenses.map((e) => [e.label, e.amount.toFixed(2)]),
    [
      incomeStatement.depreciationMode === 'per-item'
        ? 'Depreciation (Per-item rates)'
        : `Depreciation ${incomeStatement.depreciationPercent}%`,
      incomeStatement.depreciationAmount.toFixed(2),
    ],
    ['Total expenses', incomeStatement.totalExpenses.toFixed(2)],
    ['Operating profit', incomeStatement.operatingProfit.toFixed(2)],
    ['Tax', incomeStatement.taxAmount.toFixed(2)],
    ['Net profit', incomeStatement.netProfit.toFixed(2)],
    ['Drawings/Dividends', incomeStatement.drawingsDividends.toFixed(2)],
    ['Retained profit (loss)', incomeStatement.retainedProfit.toFixed(2)],
  ];

  return lines.map((row) => row.map(escapeCsvCell).join(',')).join('\n');
}
