import React, { useRef, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { CurrencyCode, InvestmentItem } from '../types/budget';
import {
  formatCurrency,
  getInvestmentLineTotal,
  sumInvestmentItems,
  sumPerItemDepreciation,
} from '../utils/calculations';
import { NumericCell } from './NumericCell';

interface InvestmentFundsTableProps {
  items: InvestmentItem[];
  currency: CurrencyCode;
  currencyPrefix?: string;
  onAdd: () => InvestmentItem;
  onUpdate: (id: string, patch: Partial<InvestmentItem>) => void;
  onRemove: (id: string) => void;
  onClearAll: () => void;
}

export function InvestmentFundsTable({
  items,
  currency,
  currencyPrefix,
  onAdd,
  onUpdate,
  onRemove,
  onClearAll,
}: InvestmentFundsTableProps) {
  const [confirmClear, setConfirmClear] = useState(false);
  const inputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const grandTotal = sumInvestmentItems(items);
  const totalPerItemDepreciation = sumPerItemDepreciation(items);
  const hasAnyItemRate = items.some(
    (i) => i.depreciationRate !== null && i.depreciationRate !== undefined
  );

  const handleAddAndFocus = () => {
    const newItem = onAdd();
    requestAnimationFrame(() => {
      inputRefs.current[newItem.id]?.focus();
    });
  };

  const handleRateChange = (id: string, raw: string) => {
    if (raw.trim() === '') {
      onUpdate(id, { depreciationRate: null });
      return;
    }
    if (!/^\d*\.?\d*$/.test(raw)) return;
    if (raw === '.') return;
    const parsed = parseFloat(raw);
    if (!Number.isNaN(parsed) && Number.isFinite(parsed)) {
      onUpdate(id, { depreciationRate: Math.max(0, Math.min(100, parsed)) });
    }
  };

  return (
    <section
      id="table-investment"
      className="bg-white border border-slate-200 rounded-xl overflow-hidden"
      aria-labelledby="table-investment-heading"
    >
      <div className="px-5 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 id="table-investment-heading" className="text-base font-semibold text-slate-900 tracking-tight">
            01. Investment Funds Table
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Total calculates as Unit Price &times; Quantity. Optionally specify a per-item Depreciation % (or leave blank to use a single global rate in Results).
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {items.length > 0 &&
            (confirmClear ? (
              <div className="inline-flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    onClearAll();
                    setConfirmClear(false);
                  }}
                  className="px-2.5 py-1.5 text-xs font-medium text-white bg-red-700 hover:bg-red-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Confirm Clear
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Clear
              </button>
            ))}

          <button
            type="button"
            onClick={handleAddAndFocus}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            Add Capital Item
          </button>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="px-6 py-12 text-center">
          <p className="text-sm font-medium text-slate-900">No startup investments added</p>
          <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
            Add equipment, tools, or setup expenses with their supplier source, quantity, unit price, and optional depreciation rate.
          </p>
          <button
            type="button"
            onClick={handleAddAndFocus}
            className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            Add First Investment Item
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[840px] border-collapse text-left">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-medium text-slate-500">
                <th scope="col" className="py-2.5 pl-5 pr-2 w-[27%]">
                  Description
                </th>
                <th scope="col" className="py-2.5 px-2 w-[21%]">
                  Source (Supplier / Price Basis)
                </th>
                <th scope="col" className="py-2.5 px-2 text-right w-[10%]">
                  Quantity
                </th>
                <th scope="col" className="py-2.5 px-2 text-right w-[15%]">
                  Unit Price ({currency})
                </th>
                <th scope="col" className="py-2.5 px-2 text-right w-[10%]">
                  Depr. %
                </th>
                <th scope="col" className="py-2.5 px-3 text-right w-[12%]">
                  Total (Unit &times; Qty)
                </th>
                <th scope="col" className="py-2.5 pl-1 pr-4 text-right w-[5%]">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((item, idx) => {
                const lineTotal = getInvestmentLineTotal(item);
                const isLastRow = idx === items.length - 1;
                return (
                  <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-1.5 pl-3.5 pr-1.5">
                      <input
                        ref={(el) => {
                          inputRefs.current[item.id] = el;
                        }}
                        type="text"
                        aria-label={`Investment description row ${idx + 1}`}
                        value={item.description}
                        placeholder="Equipment, setup, permit..."
                        onChange={(e) => onUpdate(item.id, { description: e.target.value })}
                        className="w-full px-2.5 py-1.5 text-sm text-slate-900 placeholder:text-slate-400 bg-transparent rounded-md border border-transparent hover:border-slate-200 focus:border-teal-700 focus:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-700/20 transition-colors"
                      />
                    </td>
                    <td className="py-1.5 px-1.5">
                      <input
                        type="text"
                        aria-label={`Source or supplier for ${item.description || `row ${idx + 1}`}`}
                        value={item.source}
                        placeholder="Supplier name or quote basis..."
                        onChange={(e) => onUpdate(item.id, { source: e.target.value })}
                        className="w-full px-2.5 py-1.5 text-sm text-slate-700 placeholder:text-slate-400 bg-transparent rounded-md border border-transparent hover:border-slate-200 focus:border-teal-700 focus:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-700/20 transition-colors"
                      />
                    </td>
                    <td className="py-1.5 px-1.5">
                      <NumericCell
                        value={item.quantity}
                        ariaLabel={`Quantity for ${item.description || `row ${idx + 1}`}`}
                        onChange={(quantity) => onUpdate(item.id, { quantity })}
                      />
                    </td>
                    <td className="py-1.5 px-1.5">
                      <NumericCell
                        value={item.unitPrice}
                        prefix={currencyPrefix}
                        ariaLabel={`Unit price for ${item.description || `row ${idx + 1}`}`}
                        onChange={(unitPrice) => onUpdate(item.id, { unitPrice })}
                        onEnter={isLastRow ? handleAddAndFocus : undefined}
                      />
                    </td>
                    <td className="py-1.5 px-1.5">
                      <div className="relative flex items-center">
                        <input
                          type="text"
                          inputMode="decimal"
                          aria-label={`Depreciation rate percentage for ${item.description || `row ${idx + 1}`}`}
                          value={
                            item.depreciationRate === null || item.depreciationRate === undefined
                              ? ''
                              : String(item.depreciationRate)
                          }
                          placeholder="—"
                          onChange={(e) => handleRateChange(item.id, e.target.value)}
                          className="w-full bg-transparent py-1.5 pl-2 pr-5 text-right text-sm text-slate-900 placeholder:text-slate-400 tabular-nums-strict rounded-md border border-transparent hover:border-slate-200 focus:border-teal-700 focus:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-700/20 transition-colors"
                        />
                        <span className="pointer-events-none select-none pr-1.5 text-xs text-slate-400">
                          %
                        </span>
                      </div>
                    </td>
                    <td className="py-1.5 px-3 text-right text-sm font-medium text-slate-900 tabular-nums-strict whitespace-nowrap">
                      {formatCurrency(lineTotal, currency)}
                    </td>
                    <td className="py-1.5 pl-1 pr-4 text-right">
                      <button
                        type="button"
                        onClick={() => onRemove(item.id)}
                        aria-label={`Remove ${item.description || 'investment item'}`}
                        title="Remove row"
                        className="inline-flex items-center justify-center w-8 h-8 rounded-md text-slate-400 hover:text-red-700 hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-700/30 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="bg-slate-50 border-t border-slate-200">
                <td colSpan={4} className="py-3 pl-5 pr-3 text-sm font-semibold text-slate-900">
                  Total Investment Funds (Startup Cost)
                  <span className="ml-2 text-xs font-normal text-slate-500">
                    ({items.length} {items.length === 1 ? 'item' : 'items'})
                  </span>
                </td>
                <td className="py-3 px-2 text-right text-xs text-slate-500 tabular-nums-strict whitespace-nowrap">
                  {hasAnyItemRate
                    ? `Depr: ${formatCurrency(totalPerItemDepreciation, currency)}`
                    : '—'}
                </td>
                <td className="py-3 px-3 text-right text-sm font-bold text-slate-900 tabular-nums-strict whitespace-nowrap">
                  {formatCurrency(grandTotal, currency)}
                </td>
                <td className="py-3 pr-4" />
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </section>
  );
}
