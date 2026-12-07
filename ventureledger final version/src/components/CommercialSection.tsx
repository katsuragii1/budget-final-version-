import React, { useState } from 'react';
import { Search } from 'lucide-react';
import { CurrencyCode, LineItem } from '../types/budget';
import { formatCurrency, sumLineItems } from '../utils/calculations';
import { EditableTable } from './EditableTable';

interface CommercialSectionProps {
  items: LineItem[];
  currency: CurrencyCode;
  currencyPrefix?: string;
  onAdd: () => LineItem;
  onUpdate: (id: string, patch: Partial<LineItem>) => void;
  onRemove: (id: string) => void;
  onClearAll: () => void;
}

export function CommercialSection({
  items,
  currency,
  currencyPrefix,
  onAdd,
  onUpdate,
  onRemove,
  onClearAll,
}: CommercialSectionProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const grandTotal = sumLineItems(items);
  const highestItem = items.reduce<LineItem | null>(
    (max, curr) => (!max || curr.amount > max.amount ? curr : max),
    null
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-teal-700">
            Trading &amp; Retail Budget
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mt-1">
            Commercial Budget Ledger
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            Itemize inventory purchases, retail setup costs, and launch expenses. Click any cell to edit inline; the Grand Total recalculates immediately.
          </p>
        </div>

        <div className="relative w-full md:w-64 shrink-0">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter items..."
            aria-label="Filter commercial budget items"
            className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-teal-700 focus-visible:ring-2 focus-visible:ring-teal-700/20"
          />
        </div>
      </div>

      {/* Compact single-elevation KPI strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 bg-white border border-slate-200 rounded-xl divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
        <div className="px-5 py-4">
          <p className="text-xs text-slate-500">Grand Total Capital Required</p>
          <p className="text-2xl font-bold text-slate-900 tabular-nums-strict mt-1">
            {formatCurrency(grandTotal, currency)}
          </p>
        </div>
        <div className="px-5 py-4">
          <p className="text-xs text-slate-500">Active Budget Lines</p>
          <p className="text-2xl font-bold text-slate-900 tabular-nums-strict mt-1">
            {items.length}
          </p>
        </div>
        <div className="px-5 py-4">
          <p className="text-xs text-slate-500">Largest Single Allocation</p>
          <p className="text-base font-semibold text-slate-900 mt-1 truncate">
            {highestItem && highestItem.amount > 0
              ? `${highestItem.description || 'Untitled'} · ${formatCurrency(highestItem.amount, currency)}`
              : '—'}
          </p>
        </div>
      </div>

      <EditableTable
        id="commercial-table"
        title="Commercial Expense & Inventory Schedule"
        subtitle="Press Enter inside the last Total cell to quickly append a new row."
        descriptionColumnLabel="Description"
        amountColumnLabel="Total"
        totalLabel="Grand Total"
        items={items}
        currency={currency}
        currencyPrefix={currencyPrefix}
        addButtonLabel="Add Expense Row"
        emptyTitle="Your commercial budget is blank"
        emptyDescription="Add merchandise inventory, fixtures, or storefront setup costs to calculate your retail launch total."
        searchQuery={searchQuery}
        onAdd={onAdd}
        onUpdate={onUpdate}
        onRemove={onRemove}
        onClearAll={onClearAll}
      />
    </div>
  );
}
