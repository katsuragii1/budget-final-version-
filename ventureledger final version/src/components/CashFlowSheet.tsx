import React from 'react';
import { ArrowDownToLine, Minus, Plus, Trash2 } from 'lucide-react';
import {
  CashFlowMonthColumn,
  CashFlowSeriesRow,
  ComputedMonthSummary,
  CurrencyCode,
  PaymentCategory,
} from '../types/budget';
import {
  formatCurrency,
  formatPlainNumber,
  getSeriesRowTotal,
  sanitizeNumber,
} from '../utils/calculations';
import { NumericCell } from './NumericCell';

interface CashFlowSheetProps {
  months: CashFlowMonthColumn[];
  receiptRows: CashFlowSeriesRow[];
  paymentRows: CashFlowSeriesRow[];
  monthSummaries: ComputedMonthSummary[];
  totalReceiptsAll: number;
  totalPaymentsAll: number;
  totalCashFlowAll: number;
  finalClosingBalance: number;
  currency: CurrencyCode;
  cashFlowDescription: string;
  openingBalance: number;
  hasImportableCosts: boolean;
  onUpdateSheetDescription: (description: string) => void;
  onUpdateOpeningBalance: (amount: number) => void;
  onSetMonthCount: (count: number) => void;
  onUpdateMonthName: (monthId: string, name: string) => void;
  onAddMonth: () => void;
  onRemoveLastMonth: () => void;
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
}

export function CashFlowSheet({
  months,
  receiptRows,
  paymentRows,
  monthSummaries,
  totalReceiptsAll,
  totalPaymentsAll,
  totalCashFlowAll,
  finalClosingBalance,
  currency,
  cashFlowDescription,
  openingBalance,
  hasImportableCosts,
  onUpdateSheetDescription,
  onUpdateOpeningBalance,
  onSetMonthCount,
  onUpdateMonthName,
  onAddMonth,
  onRemoveLastMonth,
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
}: CashFlowSheetProps) {
  const monthCount = months.length;

  const getValueColor = (val: number) => {
    if (val > 0.004) return 'text-green-700';
    if (val < -0.004) return 'text-red-700';
    return 'text-slate-700';
  };

  return (
    <section
      id="table-cash-flow"
      className="bg-white border border-slate-300 rounded-xl overflow-hidden"
      aria-labelledby="table-cash-flow-heading"
    >
      {/* Top Toolbar: Duration 1-12 months + Add/Remove Month */}
      <div className="px-5 py-4 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div>
          <h2 id="table-cash-flow-heading" className="text-base font-semibold text-slate-900 tracking-tight">
            04. Cash Flow Sheet
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Both Green (Receipts) and Red (Payments) rows are fully customizable—add rows, rename months, and split investments into instalments across any months.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap shrink-0">
          <div className="inline-flex items-center gap-1.5">
            <label htmlFor="cashflow-month-count" className="text-xs font-medium text-slate-600 whitespace-nowrap">
              Months:
            </label>
            <select
              id="cashflow-month-count"
              value={monthCount}
              onChange={(e) => onSetMonthCount(Number(e.target.value))}
              className="px-2.5 py-1.5 text-xs font-medium text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700 cursor-pointer"
            >
              {Array.from({ length: 12 }, (_, i) => i + 1).map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? 'Month' : 'Months'}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={onRemoveLastMonth}
            disabled={monthCount <= 1}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 border border-slate-200 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Minus className="w-3.5 h-3.5" aria-hidden="true" />
            Remove Month
          </button>
          <button
            type="button"
            onClick={onAddMonth}
            disabled={monthCount >= 12}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            Add Month
          </button>
        </div>
      </div>

      {/* Description Bar */}
      <div className="px-5 py-3 bg-slate-50 border-b border-slate-200 flex items-center gap-2">
        <label htmlFor="cashflow-description-bar" className="text-xs font-semibold text-slate-700 whitespace-nowrap shrink-0">
          Description:
        </label>
        <input
          id="cashflow-description-bar"
          type="text"
          value={cashFlowDescription}
          onChange={(e) => onUpdateSheetDescription(e.target.value)}
          placeholder="Add cash flow description, instalment schedule notes, or financing summary..."
          className="w-full px-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700 focus-visible:ring-2 focus-visible:ring-teal-700/20"
        />
      </div>

      {/* Spreadsheet Grid: Months as Columns, Categories as Rows */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="bg-slate-100 border-b border-slate-300 text-slate-900">
              <th
                scope="col"
                className="py-2.5 pl-4 pr-2 font-bold sticky left-0 bg-slate-100 z-20 border-r border-slate-300 min-w-[255px] w-[255px]"
              >
                Month:
              </th>
              {months.map((m, idx) => (
                <th
                  key={m.id}
                  scope="col"
                  className="p-1 font-bold border-r border-slate-300 min-w-[118px]"
                >
                  <input
                    type="text"
                    aria-label={`Month ${idx + 1} name`}
                    value={m.name}
                    placeholder={`Month ${idx + 1}`}
                    onChange={(e) => onUpdateMonthName(m.id, e.target.value)}
                    className="w-full px-2 py-1 text-xs font-bold uppercase tracking-wide text-slate-900 bg-transparent rounded hover:bg-white/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-700/25"
                  />
                </th>
              ))}
              <th
                scope="col"
                className="py-2.5 px-3 text-right font-bold bg-slate-200/80 text-slate-900 min-w-[135px] whitespace-nowrap"
              >
                Total ({currency})
              </th>
            </tr>
          </thead>

          <tbody>
            {/* ==================== RECEIPTS / INCOME BAND (GREEN) ==================== */}
            <tr className="bg-emerald-100 border-b border-emerald-300">
              <td
                colSpan={months.length + 2}
                className="py-2 px-4 font-bold text-emerald-950"
              >
                <div className="flex items-center justify-between gap-4">
                  <span className="uppercase tracking-wide underline decoration-emerald-700/50 underline-offset-2">
                    RECEIPTS (INCOME)
                  </span>
                  <button
                    type="button"
                    onClick={onAddReceiptRow}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-emerald-950 bg-emerald-200/80 hover:bg-emerald-200 rounded transition-colors cursor-pointer"
                  >
                    <Plus className="w-3 h-3" aria-hidden="true" />
                    Add Receipt Row
                  </button>
                </div>
              </td>
            </tr>

            {receiptRows.map((row) => {
              const rowTotal = getSeriesRowTotal(row, months);
              return (
                <tr
                  key={row.id}
                  className="bg-emerald-50/75 hover:bg-emerald-50 border-b border-emerald-200/80 transition-colors"
                >
                  <td className="py-1 pl-3 pr-1.5 sticky left-0 bg-emerald-50 z-10 border-r border-emerald-200">
                    <div className="flex items-center gap-1">
                      <input
                        type="text"
                        aria-label="Receipt line item label"
                        value={row.label}
                        placeholder="Receipt source..."
                        onChange={(e) => onUpdateReceiptLabel(row.id, e.target.value)}
                        className="w-full px-1.5 py-1 text-xs font-medium text-emerald-950 placeholder:text-emerald-700/50 bg-transparent rounded hover:bg-white/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/25"
                      />
                      {receiptRows.length > 1 && (
                        <button
                          type="button"
                          onClick={() => onRemoveReceiptRow(row.id)}
                          aria-label={`Remove ${row.label || 'receipt row'}`}
                          title="Remove row"
                          className="p-1 text-emerald-700/60 hover:text-red-700 rounded cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </td>
                  {months.map((m) => (
                    <td
                      key={m.id}
                      className="py-0.5 px-1 border-r border-emerald-200/70"
                    >
                      <NumericCell
                        value={sanitizeNumber(row.values[m.id] ?? 0)}
                        ariaLabel={`${row.label || 'Receipt'} for ${m.name}`}
                        onChange={(val) => onUpdateReceiptValue(row.id, m.id, val)}
                        inputClassName="text-xs text-emerald-950 py-1 px-1.5 focus:border-emerald-700"
                      />
                    </td>
                  ))}
                  <td className="py-1.5 px-3 text-right font-semibold text-emerald-950 bg-emerald-100/60 tabular-nums-strict whitespace-nowrap">
                    {formatPlainNumber(rowTotal)}
                  </td>
                </tr>
              );
            })}

            {/* TOTAL (A) */}
            <tr className="bg-emerald-200/70 border-b-2 border-slate-400 font-bold text-emerald-950">
              <td className="py-2 pl-4 pr-2 sticky left-0 bg-emerald-200 z-10 border-r border-emerald-300">
                TOTAL (A)
              </td>
              {monthSummaries.map((ms) => (
                <td
                  key={ms.id}
                  className="py-2 px-2.5 text-right border-r border-emerald-300 tabular-nums-strict whitespace-nowrap"
                >
                  {formatPlainNumber(ms.totalReceipts)}
                </td>
              ))}
              <td className="py-2 px-3 text-right bg-emerald-200 tabular-nums-strict whitespace-nowrap">
                {formatCurrency(totalReceiptsAll, currency)}
              </td>
            </tr>

            {/* ==================== PAYMENTS / EXPENDITURE BAND (RED) ==================== */}
            <tr className="bg-rose-100 border-b border-rose-300">
              <td
                colSpan={months.length + 2}
                className="py-2 px-4 font-bold text-rose-950"
              >
                <div className="flex items-center justify-between gap-4 flex-wrap">
                  <span className="uppercase tracking-wide underline decoration-rose-700/50 underline-offset-2">
                    PAYMENTS (EXPENDITURE)
                  </span>
                  <div className="flex items-center gap-2">
                    {hasImportableCosts && (
                      <button
                        type="button"
                        onClick={onImportFromCostTables}
                        title="Pull your Investment, Fixed, and Variable costs as editable payment rows"
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-rose-950 bg-white/80 hover:bg-white border border-rose-300 rounded transition-colors cursor-pointer"
                      >
                        <ArrowDownToLine className="w-3 h-3" aria-hidden="true" />
                        Pull from Tables 01–03
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={onAddPaymentRow}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-rose-950 bg-rose-200/80 hover:bg-rose-200 rounded transition-colors cursor-pointer"
                    >
                      <Plus className="w-3 h-3" aria-hidden="true" />
                      Add Payment Row
                    </button>
                  </div>
                </div>
              </td>
            </tr>

            {paymentRows.length === 0 ? (
              <tr className="bg-rose-50/60 border-b border-rose-200/80">
                <td
                  colSpan={months.length + 2}
                  className="py-5 px-4 text-center text-xs text-rose-900/80"
                >
                  No payment rows yet. Click <strong>Add Payment Row</strong> to enter custom expenses or investment instalments,
                  {hasImportableCosts ? ' or pull editable rows from Tables 01–03.' : '.'}
                </td>
              </tr>
            ) : (
              paymentRows.map((row) => {
                const rowTotal = getSeriesRowTotal(row, months);
                const category = row.category ?? 'operating';
                return (
                  <tr
                    key={row.id}
                    className="bg-rose-50/75 hover:bg-rose-50 border-b border-rose-200/80 transition-colors"
                  >
                    <td className="py-1 pl-3 pr-1.5 sticky left-0 bg-rose-50 z-10 border-r border-rose-200">
                      <div className="flex items-center gap-1">
                        <input
                          type="text"
                          aria-label="Payment line item label"
                          value={row.label}
                          placeholder="Expense or instalment..."
                          onChange={(e) => onUpdatePaymentLabel(row.id, e.target.value)}
                          className="w-full min-w-[110px] px-1.5 py-1 text-xs font-medium text-rose-950 placeholder:text-rose-700/50 bg-transparent rounded hover:bg-white/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-rose-600/25"
                        />
                        <select
                          aria-label={`Category for ${row.label || 'payment row'}`}
                          value={category}
                          onChange={(e) =>
                            onUpdatePaymentCategory(row.id, e.target.value as PaymentCategory)
                          }
                          title="Operating feeds Income Statement expenses; CapEx is investment instalment; Tax feeds Tax line"
                          className="px-1 py-0.5 text-[10px] font-medium text-rose-900 bg-rose-100/80 border border-rose-200 rounded focus:outline-none focus:border-rose-600 cursor-pointer shrink-0"
                        >
                          <option value="operating">Operating</option>
                          <option value="capex">CapEx</option>
                          <option value="tax">Tax</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => onRemovePaymentRow(row.id)}
                          aria-label={`Remove ${row.label || 'payment row'}`}
                          title="Remove row"
                          className="p-1 text-rose-700/60 hover:text-red-700 rounded cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                    {months.map((m) => (
                      <td
                        key={m.id}
                        className="py-0.5 px-1 border-r border-rose-200/70"
                      >
                        <NumericCell
                          value={sanitizeNumber(row.values[m.id] ?? 0)}
                          ariaLabel={`${row.label || 'Payment'} for ${m.name}`}
                          onChange={(val) => onUpdatePaymentValue(row.id, m.id, val)}
                          inputClassName="text-xs text-rose-950 py-1 px-1.5 focus:border-rose-700"
                        />
                      </td>
                    ))}
                    <td className="py-1.5 px-3 text-right font-semibold text-rose-950 bg-rose-100/60 tabular-nums-strict whitespace-nowrap">
                      {formatPlainNumber(rowTotal)}
                    </td>
                  </tr>
                );
              })
            )}

            {/* TOTAL (B) */}
            <tr className="bg-rose-200/70 border-b-2 border-slate-400 font-bold text-rose-950">
              <td className="py-2 pl-4 pr-2 sticky left-0 bg-rose-200 z-10 border-r border-rose-300">
                TOTAL (B)
              </td>
              {monthSummaries.map((ms) => (
                <td
                  key={ms.id}
                  className="py-2 px-2.5 text-right border-r border-rose-300 tabular-nums-strict whitespace-nowrap"
                >
                  {formatPlainNumber(ms.totalPayments)}
                </td>
              ))}
              <td className="py-2 px-3 text-right bg-rose-200 tabular-nums-strict whitespace-nowrap">
                {formatCurrency(totalPaymentsAll, currency)}
              </td>
            </tr>

            {/* ==================== CASH BALANCES / MATH BAND (YELLOW) ==================== */}
            <tr className="bg-amber-100 border-b border-amber-300">
              <td
                colSpan={months.length + 2}
                className="py-2 px-4 font-bold text-amber-950 uppercase tracking-wide underline decoration-amber-700/50 underline-offset-2"
              >
                CASH BALANCES (OPENING + INCOME &minus; EXPENDITURE)
              </td>
            </tr>

            {/* Cash flow (A) - (B) */}
            <tr className="bg-amber-50/80 border-b border-amber-200">
              <td className="py-2 pl-4 pr-2 sticky left-0 bg-amber-50 z-10 border-r border-amber-200 font-semibold text-amber-950">
                Cash flow (A) &minus; (B)
              </td>
              {monthSummaries.map((ms) => (
                <td
                  key={ms.id}
                  className={`py-2 px-2.5 text-right font-semibold border-r border-amber-200 tabular-nums-strict whitespace-nowrap ${getValueColor(ms.cashFlow)}`}
                >
                  {formatPlainNumber(ms.cashFlow)}
                </td>
              ))}
              <td
                className={`py-2 px-3 text-right font-bold bg-amber-100/70 tabular-nums-strict whitespace-nowrap ${getValueColor(totalCashFlowAll)}`}
              >
                {formatCurrency(totalCashFlowAll, currency)}
              </td>
            </tr>

            {/* Opening balance (Month 1 editable, Months 2..N auto-carried) */}
            <tr className="bg-amber-50/80 border-b border-amber-200">
              <td className="py-1.5 pl-4 pr-2 sticky left-0 bg-amber-50 z-10 border-r border-amber-200 font-semibold text-amber-950">
                Opening balance
              </td>
              {monthSummaries.map((ms, idx) => (
                <td
                  key={ms.id}
                  className="py-0.5 px-1 border-r border-amber-200"
                >
                  {idx === 0 ? (
                    <NumericCell
                      value={openingBalance}
                      ariaLabel="Initial opening balance"
                      onChange={onUpdateOpeningBalance}
                      inputClassName="text-xs font-semibold text-slate-900 py-1 px-1.5 focus:border-amber-700"
                    />
                  ) : (
                    <div
                      className={`py-1 px-1.5 text-right font-medium tabular-nums-strict whitespace-nowrap ${getValueColor(ms.openingBalance)}`}
                    >
                      {formatPlainNumber(ms.openingBalance)}
                    </div>
                  )}
                </td>
              ))}
              <td className="py-2 px-3 text-right text-amber-900/60 bg-amber-100/70 tabular-nums-strict whitespace-nowrap">
                {formatPlainNumber(openingBalance)}
              </td>
            </tr>

            {/* Closing balance = Opening + Cash flow (A - B) */}
            <tr className="bg-amber-100/90 font-bold">
              <td className="py-2.5 pl-4 pr-2 sticky left-0 bg-amber-100 z-10 border-r border-amber-300 text-amber-950">
                Closing balance
              </td>
              {monthSummaries.map((ms) => (
                <td
                  key={ms.id}
                  className={`py-2.5 px-2.5 text-right border-r border-amber-200 tabular-nums-strict whitespace-nowrap ${getValueColor(ms.closingBalance)}`}
                >
                  {formatPlainNumber(ms.closingBalance)}
                </td>
              ))}
              <td
                className={`py-2.5 px-3 text-right bg-amber-200/70 tabular-nums-strict whitespace-nowrap ${getValueColor(finalClosingBalance)}`}
              >
                {formatCurrency(finalClosingBalance, currency)}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  );
}
