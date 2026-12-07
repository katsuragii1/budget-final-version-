import React from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import {
  CashFlowMonthColumn,
  CashFlowSeriesRow,
  ComputedMonthSummary,
  CurrencyCode,
  DepreciationMode,
  FixedCostItem,
  ForecastIncomeStatementData,
  InvestmentItem,
  PaymentCategory,
  ProductionSubPage,
  VariableCostItem,
} from '../types/budget';
import { CashFlowChart } from './CashFlowChart';
import { CashFlowSheet } from './CashFlowSheet';
import { FixedCostsTable } from './FixedCostsTable';
import { InvestmentFundsTable } from './InvestmentFundsTable';
import { ResultsSummaryTable } from './ResultsSummaryTable';
import { VariableCostsTable } from './VariableCostsTable';

interface SmallProductionSectionProps {
  activeSubPage: ProductionSubPage;
  onSelectSubPage: (page: ProductionSubPage) => void;
  currency: CurrencyCode;
  currencyPrefix?: string;
  investmentItems: InvestmentItem[];
  fixedCostItems: FixedCostItem[];
  variableCostItems: VariableCostItem[];
  cashFlowDescription: string;
  cashFlowOpeningBalance: number;
  hasImportableCosts: boolean;
  cashFlowMonths: CashFlowMonthColumn[];
  receiptRows: CashFlowSeriesRow[];
  paymentRows: CashFlowSeriesRow[];
  monthSummaries: ComputedMonthSummary[];
  totalReceiptsAll: number;
  totalPaymentsAll: number;
  totalCashFlowAll: number;
  finalClosingBalance: number;
  incomeStatement: ForecastIncomeStatementData;
  onAddInvestment: () => InvestmentItem;
  onUpdateInvestment: (id: string, patch: Partial<InvestmentItem>) => void;
  onRemoveInvestment: (id: string) => void;
  onClearInvestments: () => void;
  onAddFixedCost: () => FixedCostItem;
  onUpdateFixedCost: (id: string, patch: Partial<FixedCostItem>) => void;
  onRemoveFixedCost: (id: string) => void;
  onClearFixedCosts: () => void;
  onAddVariableCost: () => VariableCostItem;
  onUpdateVariableCost: (id: string, patch: Partial<VariableCostItem>) => void;
  onRemoveVariableCost: (id: string) => void;
  onClearVariableCosts: () => void;
  onUpdateCashFlowDescription: (description: string) => void;
  onUpdateCashFlowOpeningBalance: (amount: number) => void;
  onSetCashFlowMonthCount: (count: number) => void;
  onUpdateMonthName: (monthId: string, name: string) => void;
  onAddCashFlowMonth: () => void;
  onRemoveCashFlowMonth: () => void;
  onAddReceiptRow: () => void;
  onUpdateReceiptLabel: (rowId: string, label: string) => void;
  onUpdateReceiptValue: (rowId: string, monthId: string, value: number) => void;
  onRemoveReceiptRow: (rowId: string) => void;
  onAddPaymentRow: () => void;
  onImportFromCostTables: () => void;
  onUpdatePaymentLabel: (rowId: string, label: string) => void;
  onUpdatePaymentCategory: (rowId: string, category: PaymentCategory) => void;
  onUpdatePaymentValue: (rowId: string, monthId: string, value: number) => void;
  onRemovePaymentRow: (rowId: string) => void;
  onUpdateVentureTitle: (title: string) => void;
  onUpdateDepreciationMode: (mode: DepreciationMode) => void;
  onUpdateDepreciationPercent: (pct: number) => void;
  onUpdateTaxAmount: (tax: number) => void;
  onUpdateDrawingsDividends: (drawings: number) => void;
}

const SUB_PAGES: { id: ProductionSubPage; label: string; shortLabel: string }[] = [
  { id: 'investment', label: '01. Investment Funds', shortLabel: '01. Investment' },
  { id: 'fixed', label: '02. Fixed Costs', shortLabel: '02. Fixed Costs' },
  { id: 'variable', label: '03. Variable Costs', shortLabel: '03. Variable Costs' },
  { id: 'cashflow', label: '04. Cash Flow Sheet', shortLabel: '04. Cash Flow' },
  { id: 'summary', label: '05. Forecast Income Statement', shortLabel: '05. Results' },
];

export function SmallProductionSection({
  activeSubPage,
  onSelectSubPage,
  currency,
  currencyPrefix,
  investmentItems,
  fixedCostItems,
  variableCostItems,
  cashFlowDescription,
  cashFlowOpeningBalance,
  hasImportableCosts,
  cashFlowMonths,
  receiptRows,
  paymentRows,
  monthSummaries,
  totalReceiptsAll,
  totalPaymentsAll,
  totalCashFlowAll,
  finalClosingBalance,
  incomeStatement,
  onAddInvestment,
  onUpdateInvestment,
  onRemoveInvestment,
  onClearInvestments,
  onAddFixedCost,
  onUpdateFixedCost,
  onRemoveFixedCost,
  onClearFixedCosts,
  onAddVariableCost,
  onUpdateVariableCost,
  onRemoveVariableCost,
  onClearVariableCosts,
  onUpdateCashFlowDescription,
  onUpdateCashFlowOpeningBalance,
  onSetCashFlowMonthCount,
  onUpdateMonthName,
  onAddCashFlowMonth,
  onRemoveCashFlowMonth,
  onAddReceiptRow,
  onUpdateReceiptLabel,
  onUpdateReceiptValue,
  onRemoveReceiptRow,
  onAddPaymentRow,
  onImportFromCostTables,
  onUpdatePaymentLabel,
  onUpdatePaymentCategory,
  onUpdatePaymentValue,
  onRemovePaymentRow,
  onUpdateVentureTitle,
  onUpdateDepreciationMode,
  onUpdateDepreciationPercent,
  onUpdateTaxAmount,
  onUpdateDrawingsDividends,
}: SmallProductionSectionProps) {
  const currentIdx = SUB_PAGES.findIndex((p) => p.id === activeSubPage);
  const prevPage = currentIdx > 0 ? SUB_PAGES[currentIdx - 1] : null;
  const nextPage = currentIdx < SUB_PAGES.length - 1 ? SUB_PAGES[currentIdx + 1] : null;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium text-teal-700">
          Manufacturing &amp; Service Budget
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mt-1">
          Small Production Financial Model
        </h1>
        <p className="text-sm text-slate-600 mt-1 max-w-2xl">
          Navigate across the five interconnected pages below. All totals, cash balances, and forecast income statement lines update automatically in real time.
        </p>
      </div>

      {/* 5-Page Sub-Navigation Bar */}
      <div
        role="tablist"
        aria-label="Small production pages"
        className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-xl overflow-x-auto"
      >
        {SUB_PAGES.map((page) => {
          const isActive = activeSubPage === page.id;
          return (
            <button
              key={page.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onSelectSubPage(page.id)}
              className={`flex-1 min-w-fit px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isActive
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
              }`}
            >
              <span className="hidden md:inline">{page.label}</span>
              <span className="md:hidden">{page.shortLabel}</span>
            </button>
          );
        })}
      </div>

      {/* Active Sub-Page Content */}
      <div>
        {activeSubPage === 'investment' && (
          <InvestmentFundsTable
            items={investmentItems}
            currency={currency}
            currencyPrefix={currencyPrefix}
            onAdd={onAddInvestment}
            onUpdate={onUpdateInvestment}
            onRemove={onRemoveInvestment}
            onClearAll={onClearInvestments}
          />
        )}

        {activeSubPage === 'fixed' && (
          <FixedCostsTable
            items={fixedCostItems}
            currency={currency}
            currencyPrefix={currencyPrefix}
            onAdd={onAddFixedCost}
            onUpdate={onUpdateFixedCost}
            onRemove={onRemoveFixedCost}
            onClearAll={onClearFixedCosts}
          />
        )}

        {activeSubPage === 'variable' && (
          <VariableCostsTable
            items={variableCostItems}
            currency={currency}
            currencyPrefix={currencyPrefix}
            onAdd={onAddVariableCost}
            onUpdate={onUpdateVariableCost}
            onRemove={onRemoveVariableCost}
            onClearAll={onClearVariableCosts}
          />
        )}

        {activeSubPage === 'cashflow' && (
          <div className="space-y-6">
            <CashFlowSheet
              months={cashFlowMonths}
              receiptRows={receiptRows}
              paymentRows={paymentRows}
              monthSummaries={monthSummaries}
              totalReceiptsAll={totalReceiptsAll}
              totalPaymentsAll={totalPaymentsAll}
              totalCashFlowAll={totalCashFlowAll}
              finalClosingBalance={finalClosingBalance}
              currency={currency}
              cashFlowDescription={cashFlowDescription}
              openingBalance={cashFlowOpeningBalance}
              hasImportableCosts={hasImportableCosts}
              onUpdateSheetDescription={onUpdateCashFlowDescription}
              onUpdateOpeningBalance={onUpdateCashFlowOpeningBalance}
              onSetMonthCount={onSetCashFlowMonthCount}
              onUpdateMonthName={onUpdateMonthName}
              onAddMonth={onAddCashFlowMonth}
              onRemoveLastMonth={onRemoveCashFlowMonth}
              onAddReceiptRow={onAddReceiptRow}
              onUpdateReceiptLabel={onUpdateReceiptLabel}
              onUpdateReceiptValue={onUpdateReceiptValue}
              onRemoveReceiptRow={onRemoveReceiptRow}
              onAddPaymentRow={onAddPaymentRow}
              onImportFromCostTables={onImportFromCostTables}
              onUpdatePaymentLabel={onUpdatePaymentLabel}
              onUpdatePaymentCategory={onUpdatePaymentCategory}
              onUpdatePaymentValue={onUpdatePaymentValue}
              onRemovePaymentRow={onRemovePaymentRow}
            />
            <CashFlowChart monthSummaries={monthSummaries} currency={currency} />
          </div>
        )}

        {activeSubPage === 'summary' && (
          <ResultsSummaryTable
            statement={incomeStatement}
            currency={currency}
            onUpdateVentureTitle={onUpdateVentureTitle}
            onUpdateDepreciationMode={onUpdateDepreciationMode}
            onUpdateDepreciationPercent={onUpdateDepreciationPercent}
            onUpdateTaxAmount={onUpdateTaxAmount}
            onUpdateDrawingsDividends={onUpdateDrawingsDividends}
            onGoToInvestmentTable={() => onSelectSubPage('investment')}
          />
        )}
      </div>

      {/* Previous / Next Page Stepper */}
      <div className="flex items-center justify-between pt-2 border-t border-slate-200">
        {prevPage ? (
          <button
            type="button"
            onClick={() => onSelectSubPage(prevPage.id)}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            {prevPage.label}
          </button>
        ) : (
          <div />
        )}

        {nextPage ? (
          <button
            type="button"
            onClick={() => onSelectSubPage(nextPage.id)}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {nextPage.label}
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        ) : (
          <div />
        )}
      </div>
    </div>
  );
}
