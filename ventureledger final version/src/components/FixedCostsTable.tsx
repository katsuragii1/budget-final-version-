import React, { useRef, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { CurrencyCode, FixedCostCadence, FixedCostItem } from '../types/budget';
import {
  formatCurrency,
  getFixedCostMonthlyAmount,
  sumFixedCostItems,
} from '../utils/calculations';
import { NumericCell } from './NumericCell';

interface FixedCostsTableProps {
  items: FixedCostItem[];
  currency: CurrencyCode;
  currencyPrefix?: string;
  onAdd: () => FixedCostItem;
  onUpdate: (id: string, patch: Partial<FixedCostItem>) => void;
  onRemove: (id: string) => void;
  onClearAll: () => void;
}

export function FixedCostsTable({
  items,
  currency,
  currencyPrefix,
  onAdd,
  onUpdate,
  onRemove,
  onClearAll,
}: FixedCostsTableProps) {
  const [confirmClear, setConfirmClear] = useState(false);
  const inputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const totalMonthly = sumFixedCostItems(items);
  const totalAnnual = totalMonthly * 12;

  const handleAddAndFocus = () => {
    const newItem = onAdd();
    requestAnimationFrame(() => {
      inputRefs.current[newItem.id]?.focus();
    });
  };

  return (
    <section
      id="table-fixed-costs"
      className="bg-white border border-slate-200 rounded-xl overflow-hidden"
      aria-labelledby="table-fixed-costs-heading"
    >
      <div className="px-5 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 id="table-fixed-costs-heading" className="text-base font-semibold text-slate-900 tracking-tight">
            02. Fixed Costs Table
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Recurring expenses independent of volume. Specify payment frequency to see how many times each cost is paid and its monthly impact.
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
            Add Fixed Cost
          </button>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="px-6 py-12 text-center">
          <p className="text-sm font-medium text-slate-900">No fixed costs added</p>
          <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
            Add rent, salaries, insurance, or subscriptions along with how often each payment occurs.
          </p>
          <button
            type="button"
            onClick={handleAddAndFocus}
            className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            Add First Fixed Cost
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[740px] border-collapse text-left">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-medium text-slate-500">
                <th scope="col" className="py-2.5 pl-5 pr-2 w-[34%]">
                  Description
                </th>
                <th scope="col" className="py-2.5 px-2 text-right w-[18%]">
                  Payment Amount ({currency})
                </th>
                <th scope="col" className="py-2.5 px-2 text-right w-[24%]">
                  Frequency (Times Paid)
                </th>
                <th scope="col" className="py-2.5 px-3 text-right w-[18%]">
                  Monthly Cost ({currency})
                </th>
                <th scope="col" className="py-2.5 pl-1 pr-4 text-right w-[6%]">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((item, idx) => {
                const monthlyEquivalent = getFixedCostMonthlyAmount(item);
                const isLastRow = idx === items.length - 1;
                return (
                  <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-1.5 pl-3.5 pr-1.5">
                      <input
                        ref={(el) => {
                          inputRefs.current[item.id] = el;
                        }}
                        type="text"
                        aria-label={`Fixed cost description row ${idx + 1}`}
                        value={item.description}
                        placeholder="Rent, salaries, utilities..."
                        onChange={(e) => onUpdate(item.id, { description: e.target.value })}
                        className="w-full px-2.5 py-1.5 text-sm text-slate-900 placeholder:text-slate-400 bg-transparent rounded-md border border-transparent hover:border-slate-200 focus:border-teal-700 focus:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-700/20 transition-colors"
                      />
                    </td>
                    <td className="py-1.5 px-1.5">
                      <NumericCell
                        value={item.amount}
                        prefix={currencyPrefix}
                        ariaLabel={`Payment amount for ${item.description || `row ${idx + 1}`}`}
                        onChange={(amount) => onUpdate(item.id, { amount })}
                        onEnter={isLastRow ? handleAddAndFocus : undefined}
                      />
                    </td>
                    <td className="py-1.5 px-1.5">
                      <div className="flex items-center justify-end gap-1.5">
                        <NumericCell
                          value={item.frequency}
                          isInteger
                          ariaLabel={`Payment frequency count for ${item.description || `row ${idx + 1}`}`}
                          onChange={(frequency) => onUpdate(item.id, { frequency })}
                          className="w-20"
                        />
                        <select
                          aria-label={`Frequency period for ${item.description || `row ${idx + 1}`}`}
                          value={item.cadence}
                          onChange={(e) =>
                            onUpdate(item.id, { cadence: e.target.value as FixedCostCadence })
                          }
                          className="px-2 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:border-teal-700 cursor-pointer"
                        >
                          <option value="monthly">&times; / month</option>
                          <option value="yearly">&times; / year</option>
                        </select>
                      </div>
                    </td>
                    <td className="py-1.5 px-3 text-right text-sm font-medium text-slate-900 tabular-nums-strict whitespace-nowrap">
                      {formatCurrency(monthlyEquivalent, currency)}
                    </td>
                    <td className="py-1.5 pl-1 pr-4 text-right">
                      <button
                        type="button"
                        onClick={() => onRemove(item.id)}
                        aria-label={`Remove ${item.description || 'fixed cost'}`}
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
                <td colSpan={3} className="py-3 pl-5 pr-3 text-sm font-semibold text-slate-900">
                  Total Monthly Fixed Costs
                  <span className="ml-2 text-xs font-normal text-slate-500">
                    (Annualized: {formatCurrency(totalAnnual, currency)} / yr)
                  </span>
                </td>
                <td className="py-3 px-3 text-right text-sm font-bold text-slate-900 tabular-nums-strict whitespace-nowrap">
                  {formatCurrency(totalMonthly, currency)}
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
