import React, { useRef, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { CurrencyCode, LineItem } from '../types/budget';
import { formatCurrency, sumLineItems } from '../utils/calculations';
import { NumericCell } from './NumericCell';

interface EditableTableProps {
  id?: string;
  title: string;
  subtitle: string;
  descriptionColumnLabel?: string;
  amountColumnLabel?: string;
  totalLabel: string;
  items: LineItem[];
  currency: CurrencyCode;
  currencyPrefix?: string;
  addButtonLabel?: string;
  emptyTitle?: string;
  emptyDescription?: string;
  searchQuery?: string;
  onAdd: () => LineItem;
  onUpdate: (id: string, patch: Partial<LineItem>) => void;
  onRemove: (id: string) => void;
  onClearAll?: () => void;
}

export function EditableTable({
  id,
  title,
  subtitle,
  descriptionColumnLabel = 'Description',
  amountColumnLabel = 'Total',
  totalLabel,
  items,
  currency,
  currencyPrefix,
  addButtonLabel = 'Add Row',
  emptyTitle = 'No entries yet',
  emptyDescription = 'Add your first line item to calculate totals automatically.',
  searchQuery = '',
  onAdd,
  onUpdate,
  onRemove,
  onClearAll,
}: EditableTableProps) {
  const [confirmClear, setConfirmClear] = useState(false);
  const inputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const visibleItems = normalizedQuery
    ? items.filter((item) => item.description.toLowerCase().includes(normalizedQuery))
    : items;

  const grandTotal = sumLineItems(items);

  const handleAddAndFocus = () => {
    const newItem = onAdd();
    requestAnimationFrame(() => {
      inputRefs.current[newItem.id]?.focus();
    });
  };

  return (
    <section
      id={id}
      className="bg-white border border-slate-200 rounded-xl overflow-hidden"
      aria-labelledby={id ? `${id}-heading` : undefined}
    >
      <div className="px-5 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="min-w-0">
          <h2
            id={id ? `${id}-heading` : undefined}
            className="text-base font-semibold text-slate-900 tracking-tight"
          >
            {title}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>
        </div>

        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          {onClearAll && items.length > 0 && (
            confirmClear ? (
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
            )
          )}
          <button
            type="button"
            onClick={handleAddAndFocus}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            {addButtonLabel}
          </button>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="px-6 py-12 text-center">
          <p className="text-sm font-medium text-slate-900">{emptyTitle}</p>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">{emptyDescription}</p>
          <div className="mt-4 flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={handleAddAndFocus}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              Add First Item
            </button>
          </div>
        </div>
      ) : visibleItems.length === 0 ? (
        <div className="px-6 py-10 text-center">
          <p className="text-sm font-medium text-slate-900">No matching items</p>
          <p className="text-xs text-slate-500 mt-1">
            No descriptions match "{searchQuery}".
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-medium text-slate-500">
                <th scope="col" className="py-2.5 pl-5 pr-3 w-[65%] sm:w-[68%]">
                  {descriptionColumnLabel}
                </th>
                <th scope="col" className="py-2.5 px-3 text-right w-[25%] sm:w-[24%]">
                  {amountColumnLabel} ({currency})
                </th>
                <th scope="col" className="py-2.5 pl-2 pr-4 text-right w-[10%] sm:w-[8%]">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visibleItems.map((item, idx) => {
                const isLastRow = idx === visibleItems.length - 1;
                return (
                  <tr
                    key={item.id}
                    className="group hover:bg-slate-50/80 transition-colors"
                  >
                    <td className="py-1.5 pl-3.5 pr-2">
                      <input
                        ref={(el) => {
                          inputRefs.current[item.id] = el;
                        }}
                        type="text"
                        aria-label={`${descriptionColumnLabel} for row ${idx + 1}`}
                        value={item.description}
                        placeholder="Enter item or expense name..."
                        onChange={(e) => onUpdate(item.id, { description: e.target.value })}
                        className="w-full px-2.5 py-1.5 text-sm text-slate-900 placeholder:text-slate-400 bg-transparent rounded-md border border-transparent hover:border-slate-200 focus:border-teal-700 focus:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-700/20 transition-colors"
                      />
                    </td>
                    <td className="py-1.5 px-2">
                      <NumericCell
                        value={item.amount}
                        prefix={currencyPrefix}
                        ariaLabel={`${amountColumnLabel} for ${item.description || `row ${idx + 1}`}`}
                        onChange={(amount) => onUpdate(item.id, { amount })}
                        onEnter={isLastRow && !normalizedQuery ? handleAddAndFocus : undefined}
                      />
                    </td>
                    <td className="py-1.5 pl-1 pr-4 text-right">
                      <button
                        type="button"
                        onClick={() => onRemove(item.id)}
                        aria-label={`Remove ${item.description || 'row'}`}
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
                <td className="py-3 pl-5 pr-3 text-sm font-semibold text-slate-900">
                  {totalLabel}
                  <span className="ml-2 text-xs font-normal text-slate-500">
                    ({items.length} {items.length === 1 ? 'item' : 'items'})
                  </span>
                </td>
                <td className="py-3 px-4 text-right text-sm font-bold text-slate-900 tabular-nums-strict">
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
