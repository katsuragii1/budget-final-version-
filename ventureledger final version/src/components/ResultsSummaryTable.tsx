import React from 'react';
import {
  CurrencyCode,
  DepreciationMode,
  ForecastIncomeStatementData,
} from '../types/budget';
import { formatPlainNumber } from '../utils/calculations';
import { NumericCell } from './NumericCell';

interface ResultsSummaryTableProps {
  statement: ForecastIncomeStatementData;
  currency: CurrencyCode;
  onUpdateVentureTitle: (title: string) => void;
  onUpdateDepreciationMode: (mode: DepreciationMode) => void;
  onUpdateDepreciationPercent: (pct: number) => void;
  onUpdateTaxAmount: (tax: number) => void;
  onUpdateDrawingsDividends: (drawings: number) => void;
  onGoToInvestmentTable: () => void;
}

export function ResultsSummaryTable({
  statement,
  currency,
  onUpdateVentureTitle,
  onUpdateDepreciationMode,
  onUpdateDepreciationPercent,
  onUpdateTaxAmount,
  onUpdateDrawingsDividends,
  onGoToInvestmentTable,
}: ResultsSummaryTableProps) {
  const getProfitColor = (val: number) => {
    if (val > 0.004) return 'text-green-700';
    if (val < -0.004) return 'text-red-700';
    return 'text-slate-900';
  };

  return (
    <section
      id="table-results-summary"
      className="max-w-2xl mx-auto"
      aria-labelledby="table-results-summary-heading"
    >
      <div className="bg-white border-2 border-slate-900 overflow-hidden">
        {/* Top Venture Title & Forecast Income Statement Header */}
        <div className="px-4 pt-3 pb-2.5 border-b border-slate-300 text-center space-y-1">
          <input
            type="text"
            aria-label="Project or venture name"
            value={statement.ventureTitle}
            placeholder="(Enter your project or venture name)"
            onChange={(e) => onUpdateVentureTitle(e.target.value)}
            className="w-full text-center text-sm font-semibold text-red-700 placeholder:text-slate-400 bg-transparent border border-transparent hover:border-slate-200 focus:border-slate-400 focus:outline-none rounded px-2 py-0.5"
          />
          <h2
            id="table-results-summary-heading"
            className="text-lg font-bold text-red-700 tracking-tight"
          >
            Forecast Income Statement
          </h2>
          <p className="text-[11px] text-slate-500">
            Covering {statement.monthCount} {statement.monthCount === 1 ? 'month' : 'months'} from Cash Flow &amp; Cost Schedules
          </p>
        </div>

        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-slate-300 text-xs font-medium text-slate-600">
              <th scope="col" className="py-1.5 pl-4 pr-2 w-[54%]">
                <span className="sr-only">Line Item</span>
              </th>
              <th scope="col" className="py-1.5 px-3 text-center w-[23%] border-l border-slate-200">
                {currency}
              </th>
              <th scope="col" className="py-1.5 px-3 text-center w-[23%] border-l border-slate-200">
                {currency}
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-200">
            {/* Sales revenue */}
            <tr>
              <td className="py-2 pl-4 pr-2 font-bold text-slate-900">
                Sales revenue
              </td>
              <td className="py-2 px-3 border-l border-slate-200" />
              <td className="py-2 px-3 text-right font-semibold text-slate-900 bg-sky-50 border-l border-slate-200 border-b-2 border-b-slate-400 tabular-nums-strict">
                {formatPlainNumber(statement.salesRevenue)}
              </td>
            </tr>

            {/* Blank spacer row */}
            <tr>
              <td className="py-1.5 pl-4 pr-2">&nbsp;</td>
              <td className="py-1.5 px-3 border-l border-slate-200" />
              <td className="py-1.5 px-3 border-l border-slate-200 bg-sky-100/60" />
            </tr>

            {/* Expenses Header */}
            <tr>
              <td colSpan={3} className="py-1.5 pl-4 pr-2 font-bold italic underline text-slate-900">
                Expenses
              </td>
            </tr>

            {/* Operating expenses subheader */}
            <tr>
              <td colSpan={3} className="py-1.5 pl-4 pr-2 font-bold italic text-slate-900">
                Operating expenses
              </td>
            </tr>

            {/* Itemized Operating Expenses */}
            {statement.operatingExpenses.map((exp) => (
              <tr key={exp.id}>
                <td className="py-1.5 pl-4 pr-2 text-slate-800">
                  {exp.label}
                </td>
                <td className="py-1.5 px-3 text-right text-slate-900 bg-orange-50/70 border-l border-slate-200 tabular-nums-strict">
                  {formatPlainNumber(exp.amount)}
                </td>
                <td className="py-1.5 px-3 border-l border-slate-200" />
              </tr>
            ))}

            {/* Depreciation (User choice: Global rate for all items OR Per-item rate from Table 01) */}
            <tr>
              <td className="py-2 pl-4 pr-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold italic text-slate-900">Depreciation</span>
                  <select
                    aria-label="Depreciation calculation mode"
                    value={statement.depreciationMode}
                    onChange={(e) =>
                      onUpdateDepreciationMode(e.target.value as DepreciationMode)
                    }
                    className="px-2 py-0.5 text-xs font-medium text-slate-800 bg-slate-50 border border-slate-200 rounded focus:outline-none focus:border-teal-700 cursor-pointer"
                  >
                    <option value="global">All items (Custom %)</option>
                    <option value="per-item">By item (Table 01)</option>
                  </select>

                  {statement.depreciationMode === 'global' ? (
                    <div className="inline-flex items-center border border-slate-200 rounded bg-slate-50">
                      <NumericCell
                        value={statement.depreciationPercent}
                        suffix="%"
                        ariaLabel="Global depreciation percentage"
                        onChange={onUpdateDepreciationPercent}
                        className="w-16"
                        inputClassName="text-xs font-semibold text-slate-900 py-0.5 px-1"
                      />
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={onGoToInvestmentTable}
                      className="text-[11px] font-medium text-teal-700 hover:text-teal-900 underline underline-offset-2 cursor-pointer"
                    >
                      {statement.perItemDepreciationCount > 0
                        ? `${statement.perItemDepreciationCount} item rate(s) active`
                        : 'Set item rates in Table 01'}
                    </button>
                  )}
                </div>
              </td>
              <td className="py-2 px-3 text-right text-slate-900 bg-orange-50/70 border-l border-slate-200 tabular-nums-strict">
                {formatPlainNumber(statement.depreciationAmount)}
              </td>
              <td className="py-2 px-3 border-l border-slate-200" />
            </tr>

            {/* Total expenses */}
            <tr className="border-t-2 border-slate-400">
              <td className="py-2 pl-4 pr-2 font-bold italic text-slate-900">
                Total expenses
              </td>
              <td className="py-2 px-3 text-right font-semibold text-slate-900 bg-orange-100/70 border-l border-slate-200 tabular-nums-strict">
                {formatPlainNumber(statement.totalExpenses)}
              </td>
              <td className="py-2 px-3 text-right font-semibold text-slate-900 bg-sky-50 border-l border-slate-200 tabular-nums-strict">
                {formatPlainNumber(statement.totalExpenses)}
              </td>
            </tr>

            {/* Operating profit */}
            <tr className="border-t border-slate-300">
              <td className="py-2 pl-4 pr-2 font-bold text-slate-900">
                Operating profit
              </td>
              <td className="py-2 px-3 border-l border-slate-200" />
              <td
                className={`py-2 px-3 text-right font-bold bg-sky-100/70 border-l border-slate-200 tabular-nums-strict ${getProfitColor(statement.operatingProfit)}`}
              >
                {formatPlainNumber(statement.operatingProfit)}
              </td>
            </tr>

            {/* Tax (auto from Cash Flow Tax rows if any, else editable inline) */}
            <tr>
              <td className="py-1.5 pl-4 pr-2 font-bold italic text-slate-900">
                Tax
                {statement.hasCashFlowTaxRows && (
                  <span className="ml-2 text-[11px] font-normal not-italic text-slate-500">
                    (from Cash Flow)
                  </span>
                )}
              </td>
              <td className="py-1 px-1.5 border-l border-slate-200">
                {statement.hasCashFlowTaxRows ? (
                  <div className="py-1 px-2 text-right text-sm text-slate-600 tabular-nums-strict">
                    {formatPlainNumber(statement.taxAmount)}
                  </div>
                ) : (
                  <NumericCell
                    value={statement.taxAmount}
                    ariaLabel="Tax amount"
                    onChange={onUpdateTaxAmount}
                    inputClassName="text-sm text-slate-900 py-1 px-2"
                  />
                )}
              </td>
              <td className="py-1.5 px-3 text-right text-slate-900 bg-sky-50 border-l border-slate-200 tabular-nums-strict">
                {formatPlainNumber(statement.taxAmount)}
              </td>
            </tr>

            {/* Net profit */}
            <tr className="border-t border-slate-300">
              <td className="py-2 pl-4 pr-2 font-bold text-slate-900">
                Net profit
              </td>
              <td className="py-2 px-3 border-l border-slate-200" />
              <td
                className={`py-2 px-3 text-right font-bold bg-sky-100/70 border-l border-slate-200 tabular-nums-strict ${getProfitColor(statement.netProfit)}`}
              >
                {formatPlainNumber(statement.netProfit)}
              </td>
            </tr>

            {/* Drawings / Dividends (editable inline) */}
            <tr>
              <td className="py-1.5 pl-4 pr-2 font-bold italic text-slate-900">
                Drawings/Dividends
              </td>
              <td className="py-1 px-1.5 border-l border-slate-200">
                <NumericCell
                  value={statement.drawingsDividends}
                  ariaLabel="Drawings or dividends"
                  onChange={onUpdateDrawingsDividends}
                  inputClassName="text-sm text-slate-900 py-1 px-2"
                />
              </td>
              <td className="py-1.5 px-3 text-right text-slate-900 bg-sky-50 border-l border-slate-200 tabular-nums-strict">
                {formatPlainNumber(statement.drawingsDividends)}
              </td>
            </tr>

            {/* Retained profit (loss) */}
            <tr className="border-t-2 border-slate-400">
              <td className="py-2.5 pl-4 pr-2 font-bold text-slate-900">
                Retained profit (loss)
              </td>
              <td className="py-2.5 px-3 border-l border-slate-200" />
              <td
                className={`py-2.5 px-3 text-right font-bold bg-sky-200/70 border-l border-slate-200 tabular-nums-strict ${getProfitColor(statement.retainedProfit)}`}
              >
                {formatPlainNumber(statement.retainedProfit)}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  );
}
