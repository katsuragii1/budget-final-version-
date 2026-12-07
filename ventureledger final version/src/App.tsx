import React, { useEffect, useMemo, useState } from 'react';
import {
  Download,
  Factory,
  Menu,
  RotateCcw,
  ShoppingBag,
  X,
} from 'lucide-react';
import { CommercialSection } from './components/CommercialSection';
import { SmallProductionSection } from './components/SmallProductionSection';
import {
  createCashFlowMonth,
  CURRENCIES,
  DEFAULT_WORKSPACE_STATE,
} from './data/defaults';
import {
  AppSection,
  BudgetWorkspaceState,
  CashFlowSeriesRow,
  CurrencyCode,
  DepreciationMode,
  FixedCostItem,
  InvestmentItem,
  LineItem,
  PaymentCategory,
  ProductionSubPage,
  VariableCostItem,
} from './types/budget';
import {
  computeForecastIncomeStatement,
  computeMatrixCashFlow,
  formatCurrency,
  generateCommercialCsv,
  generateProductionCsv,
  getFixedCostMonthlyAmount,
  sumInvestmentItems,
  sumLineItems,
  sumVariableCostItems,
} from './utils/calculations';

const STORAGE_KEY = 'ventureledger_workspace_v6';

const PRODUCTION_PAGE_NAV: { id: ProductionSubPage; label: string }[] = [
  { id: 'investment', label: '01. Investment Funds' },
  { id: 'fixed', label: '02. Fixed Costs' },
  { id: 'variable', label: '03. Variable Costs' },
  { id: 'cashflow', label: '04. Cash Flow Sheet' },
  { id: 'summary', label: '05. Forecast Income Statement' },
];

function createId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function loadSavedWorkspace(): BudgetWorkspaceState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_WORKSPACE_STATE;
    const parsed = JSON.parse(raw) as Partial<BudgetWorkspaceState>;
    return {
      currency: parsed.currency ?? DEFAULT_WORKSPACE_STATE.currency,
      commercialItems: Array.isArray(parsed.commercialItems)
        ? parsed.commercialItems
        : DEFAULT_WORKSPACE_STATE.commercialItems,
      investmentItems: Array.isArray(parsed.investmentItems)
        ? parsed.investmentItems
        : DEFAULT_WORKSPACE_STATE.investmentItems,
      fixedCostItems: Array.isArray(parsed.fixedCostItems)
        ? parsed.fixedCostItems
        : DEFAULT_WORKSPACE_STATE.fixedCostItems,
      variableCostItems: Array.isArray(parsed.variableCostItems)
        ? parsed.variableCostItems
        : DEFAULT_WORKSPACE_STATE.variableCostItems,
      cashFlowDescription:
        typeof parsed.cashFlowDescription === 'string'
          ? parsed.cashFlowDescription
          : DEFAULT_WORKSPACE_STATE.cashFlowDescription,
      cashFlowOpeningBalance:
        typeof parsed.cashFlowOpeningBalance === 'number'
          ? parsed.cashFlowOpeningBalance
          : DEFAULT_WORKSPACE_STATE.cashFlowOpeningBalance,
      cashFlowMonths:
        Array.isArray(parsed.cashFlowMonths) &&
        parsed.cashFlowMonths.length >= 1 &&
        parsed.cashFlowMonths.length <= 12
          ? parsed.cashFlowMonths
          : DEFAULT_WORKSPACE_STATE.cashFlowMonths,
      receiptRows:
        Array.isArray(parsed.receiptRows) && parsed.receiptRows.length > 0
          ? parsed.receiptRows
          : DEFAULT_WORKSPACE_STATE.receiptRows,
      paymentRows: Array.isArray(parsed.paymentRows)
        ? parsed.paymentRows
        : DEFAULT_WORKSPACE_STATE.paymentRows,
      ventureTitle:
        typeof parsed.ventureTitle === 'string'
          ? parsed.ventureTitle
          : DEFAULT_WORKSPACE_STATE.ventureTitle,
      depreciationMode:
        parsed.depreciationMode === 'per-item' || parsed.depreciationMode === 'global'
          ? parsed.depreciationMode
          : DEFAULT_WORKSPACE_STATE.depreciationMode,
      depreciationPercent:
        typeof parsed.depreciationPercent === 'number'
          ? parsed.depreciationPercent
          : DEFAULT_WORKSPACE_STATE.depreciationPercent,
      taxAmount:
        typeof parsed.taxAmount === 'number'
          ? parsed.taxAmount
          : DEFAULT_WORKSPACE_STATE.taxAmount,
      drawingsDividends:
        typeof parsed.drawingsDividends === 'number'
          ? parsed.drawingsDividends
          : DEFAULT_WORKSPACE_STATE.drawingsDividends,
    };
  } catch {
    return DEFAULT_WORKSPACE_STATE;
  }
}

export default function App() {
  const [activeSection, setActiveSection] = useState<AppSection>('commercial');
  const [activeSubPage, setActiveSubPage] = useState<ProductionSubPage>('investment');
  const [workspace, setWorkspace] = useState<BudgetWorkspaceState>(loadSavedWorkspace);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(workspace));
    } catch {
      // Ignore storage quota issues gracefully
    }
  }, [workspace]);

  const currencyConfig =
    CURRENCIES.find((c) => c.code === workspace.currency) ?? CURRENCIES[0];

  const currencyPrefix = currencyConfig.isSuffix ? undefined : currencyConfig.symbol;

  const commercialGrandTotal = useMemo(
    () => sumLineItems(workspace.commercialItems),
    [workspace.commercialItems]
  );

  const hasImportableCosts =
    workspace.investmentItems.length > 0 ||
    workspace.fixedCostItems.length > 0 ||
    workspace.variableCostItems.length > 0;

  const cashFlowComputed = useMemo(
    () =>
      computeMatrixCashFlow(
        workspace.cashFlowMonths,
        workspace.receiptRows,
        workspace.paymentRows,
        workspace.cashFlowOpeningBalance
      ),
    [
      workspace.cashFlowMonths,
      workspace.receiptRows,
      workspace.paymentRows,
      workspace.cashFlowOpeningBalance,
    ]
  );

  const incomeStatement = useMemo(
    () =>
      computeForecastIncomeStatement(
        workspace.ventureTitle,
        workspace.cashFlowMonths,
        workspace.receiptRows,
        workspace.paymentRows,
        workspace.investmentItems,
        workspace.fixedCostItems,
        workspace.variableCostItems,
        workspace.depreciationMode,
        workspace.depreciationPercent,
        workspace.taxAmount,
        workspace.drawingsDividends
      ),
    [
      workspace.ventureTitle,
      workspace.cashFlowMonths,
      workspace.receiptRows,
      workspace.paymentRows,
      workspace.investmentItems,
      workspace.fixedCostItems,
      workspace.variableCostItems,
      workspace.depreciationMode,
      workspace.depreciationPercent,
      workspace.taxAmount,
      workspace.drawingsDividends,
    ]
  );

  // Commercial handlers
  const handleAddCommercial = (): LineItem => {
    const item: LineItem = { id: createId('com'), description: '', amount: 0 };
    setWorkspace((prev) => ({
      ...prev,
      commercialItems: [...prev.commercialItems, item],
    }));
    return item;
  };

  const handleUpdateCommercial = (id: string, patch: Partial<LineItem>) => {
    setWorkspace((prev) => ({
      ...prev,
      commercialItems: prev.commercialItems.map((item) =>
        item.id === id ? { ...item, ...patch } : item
      ),
    }));
  };

  const handleRemoveCommercial = (id: string) => {
    setWorkspace((prev) => ({
      ...prev,
      commercialItems: prev.commercialItems.filter((item) => item.id !== id),
    }));
  };

  const handleClearCommercial = () => {
    setWorkspace((prev) => ({ ...prev, commercialItems: [] }));
  };

  // Investment Funds handlers
  const handleAddInvestment = (): InvestmentItem => {
    const item: InvestmentItem = {
      id: createId('inv'),
      description: '',
      source: '',
      quantity: 1,
      unitPrice: 0,
      depreciationRate: null,
    };
    setWorkspace((prev) => ({
      ...prev,
      investmentItems: [...prev.investmentItems, item],
    }));
    return item;
  };

  const handleUpdateInvestment = (id: string, patch: Partial<InvestmentItem>) => {
    setWorkspace((prev) => ({
      ...prev,
      investmentItems: prev.investmentItems.map((item) =>
        item.id === id ? { ...item, ...patch } : item
      ),
    }));
  };

  const handleRemoveInvestment = (id: string) => {
    setWorkspace((prev) => ({
      ...prev,
      investmentItems: prev.investmentItems.filter((item) => item.id !== id),
    }));
  };

  const handleClearInvestments = () => {
    setWorkspace((prev) => ({ ...prev, investmentItems: [] }));
  };

  // Fixed Costs handlers
  const handleAddFixedCost = (): FixedCostItem => {
    const item: FixedCostItem = {
      id: createId('fix'),
      description: '',
      amount: 0,
      frequency: 1,
      cadence: 'monthly',
    };
    setWorkspace((prev) => ({
      ...prev,
      fixedCostItems: [...prev.fixedCostItems, item],
    }));
    return item;
  };

  const handleUpdateFixedCost = (id: string, patch: Partial<FixedCostItem>) => {
    setWorkspace((prev) => ({
      ...prev,
      fixedCostItems: prev.fixedCostItems.map((item) =>
        item.id === id ? { ...item, ...patch } : item
      ),
    }));
  };

  const handleRemoveFixedCost = (id: string) => {
    setWorkspace((prev) => ({
      ...prev,
      fixedCostItems: prev.fixedCostItems.filter((item) => item.id !== id),
    }));
  };

  const handleClearFixedCosts = () => {
    setWorkspace((prev) => ({ ...prev, fixedCostItems: [] }));
  };

  // Variable Costs handlers
  const handleAddVariableCost = (): VariableCostItem => {
    const item: VariableCostItem = {
      id: createId('var'),
      description: '',
      unitCost: 0,
      quantity: 1,
    };
    setWorkspace((prev) => ({
      ...prev,
      variableCostItems: [...prev.variableCostItems, item],
    }));
    return item;
  };

  const handleUpdateVariableCost = (id: string, patch: Partial<VariableCostItem>) => {
    setWorkspace((prev) => ({
      ...prev,
      variableCostItems: prev.variableCostItems.map((item) =>
        item.id === id ? { ...item, ...patch } : item
      ),
    }));
  };

  const handleRemoveVariableCost = (id: string) => {
    setWorkspace((prev) => ({
      ...prev,
      variableCostItems: prev.variableCostItems.filter((item) => item.id !== id),
    }));
  };

  const handleClearVariableCosts = () => {
    setWorkspace((prev) => ({ ...prev, variableCostItems: [] }));
  };

  // Cash Flow Matrix handlers (1 to 12 custom months)
  const handleUpdateCashFlowDescription = (cashFlowDescription: string) => {
    setWorkspace((prev) => ({ ...prev, cashFlowDescription }));
  };

  const handleUpdateCashFlowOpeningBalance = (cashFlowOpeningBalance: number) => {
    setWorkspace((prev) => ({ ...prev, cashFlowOpeningBalance }));
  };

  const handleSetCashFlowMonthCount = (count: number) => {
    const clamped = Math.max(1, Math.min(12, Math.round(count)));
    setWorkspace((prev) => {
      const current = prev.cashFlowMonths;
      if (clamped === current.length) return prev;
      if (clamped < current.length) {
        return { ...prev, cashFlowMonths: current.slice(0, clamped) };
      }
      const next = [...current];
      for (let m = current.length + 1; m <= clamped; m++) {
        next.push(createCashFlowMonth(m));
      }
      return { ...prev, cashFlowMonths: next };
    });
  };

  const handleUpdateMonthName = (monthId: string, name: string) => {
    setWorkspace((prev) => ({
      ...prev,
      cashFlowMonths: prev.cashFlowMonths.map((m) =>
        m.id === monthId ? { ...m, name } : m
      ),
    }));
  };

  const handleAddCashFlowMonth = () => {
    setWorkspace((prev) => {
      if (prev.cashFlowMonths.length >= 12) return prev;
      const nextMonthNum = prev.cashFlowMonths.length + 1;
      return {
        ...prev,
        cashFlowMonths: [...prev.cashFlowMonths, createCashFlowMonth(nextMonthNum)],
      };
    });
  };

  const handleRemoveCashFlowMonth = () => {
    setWorkspace((prev) => {
      if (prev.cashFlowMonths.length <= 1) return prev;
      return {
        ...prev,
        cashFlowMonths: prev.cashFlowMonths.slice(0, -1),
      };
    });
  };

  const handleAddReceiptRow = () => {
    const row: CashFlowSeriesRow = {
      id: createId('rec'),
      label: '',
      values: {},
    };
    setWorkspace((prev) => ({
      ...prev,
      receiptRows: [...prev.receiptRows, row],
    }));
  };

  const handleUpdateReceiptLabel = (rowId: string, label: string) => {
    setWorkspace((prev) => ({
      ...prev,
      receiptRows: prev.receiptRows.map((r) =>
        r.id === rowId ? { ...r, label } : r
      ),
    }));
  };

  const handleUpdateReceiptValue = (rowId: string, monthId: string, value: number) => {
    setWorkspace((prev) => ({
      ...prev,
      receiptRows: prev.receiptRows.map((r) =>
        r.id === rowId ? { ...r, values: { ...r.values, [monthId]: value } } : r
      ),
    }));
  };

  const handleRemoveReceiptRow = (rowId: string) => {
    setWorkspace((prev) => ({
      ...prev,
      receiptRows: prev.receiptRows.filter((r) => r.id !== rowId),
    }));
  };

  const handleAddPaymentRow = () => {
    const row: CashFlowSeriesRow = {
      id: createId('pay'),
      label: '',
      category: 'operating',
      values: {},
    };
    setWorkspace((prev) => ({
      ...prev,
      paymentRows: [...prev.paymentRows, row],
    }));
  };

  const handleImportFromCostTables = () => {
    setWorkspace((prev) => {
      const importedRows: CashFlowSeriesRow[] = [];
      const firstMonthId = prev.cashFlowMonths[0]?.id;

      const totalInvestment = sumInvestmentItems(prev.investmentItems);
      if (totalInvestment > 0 && firstMonthId) {
        importedRows.push({
          id: createId('pay-inv'),
          label: 'Investment Funds',
          category: 'capex',
          values: { [firstMonthId]: totalInvestment },
        });
      }

      prev.fixedCostItems.forEach((item) => {
        const monthly = getFixedCostMonthlyAmount(item);
        const values: Record<string, number> = {};
        prev.cashFlowMonths.forEach((m) => {
          values[m.id] = monthly;
        });
        importedRows.push({
          id: createId('pay-fix'),
          label: item.description || 'Fixed cost',
          category: 'operating',
          values,
        });
      });

      const monthlyVariable = sumVariableCostItems(prev.variableCostItems);
      if (monthlyVariable > 0) {
        const values: Record<string, number> = {};
        prev.cashFlowMonths.forEach((m) => {
          values[m.id] = monthlyVariable;
        });
        importedRows.push({
          id: createId('pay-var'),
          label: 'Variable costs',
          category: 'operating',
          values,
        });
      }

      if (importedRows.length === 0) return prev;

      return {
        ...prev,
        paymentRows: [...prev.paymentRows, ...importedRows],
      };
    });
  };

  const handleUpdatePaymentLabel = (rowId: string, label: string) => {
    setWorkspace((prev) => ({
      ...prev,
      paymentRows: prev.paymentRows.map((r) =>
        r.id === rowId ? { ...r, label } : r
      ),
    }));
  };

  const handleUpdatePaymentCategory = (rowId: string, category: PaymentCategory) => {
    setWorkspace((prev) => ({
      ...prev,
      paymentRows: prev.paymentRows.map((r) =>
        r.id === rowId ? { ...r, category } : r
      ),
    }));
  };

  const handleUpdatePaymentValue = (rowId: string, monthId: string, value: number) => {
    setWorkspace((prev) => ({
      ...prev,
      paymentRows: prev.paymentRows.map((r) =>
        r.id === rowId ? { ...r, values: { ...r.values, [monthId]: value } } : r
      ),
    }));
  };

  const handleRemovePaymentRow = (rowId: string) => {
    setWorkspace((prev) => ({
      ...prev,
      paymentRows: prev.paymentRows.filter((r) => r.id !== rowId),
    }));
  };

  // Forecast Income Statement handlers
  const handleUpdateVentureTitle = (ventureTitle: string) => {
    setWorkspace((prev) => ({ ...prev, ventureTitle }));
  };

  const handleUpdateDepreciationMode = (depreciationMode: DepreciationMode) => {
    setWorkspace((prev) => ({ ...prev, depreciationMode }));
  };

  const handleUpdateDepreciationPercent = (depreciationPercent: number) => {
    setWorkspace((prev) => ({ ...prev, depreciationPercent }));
  };

  const handleUpdateTaxAmount = (taxAmount: number) => {
    setWorkspace((prev) => ({ ...prev, taxAmount }));
  };

  const handleUpdateDrawingsDividends = (drawingsDividends: number) => {
    setWorkspace((prev) => ({ ...prev, drawingsDividends }));
  };

  const handleExportCsv = () => {
    const csv =
      activeSection === 'commercial'
        ? generateCommercialCsv(workspace.commercialItems, workspace.currency)
        : generateProductionCsv(
            workspace.investmentItems,
            workspace.fixedCostItems,
            workspace.variableCostItems,
            workspace.cashFlowDescription,
            workspace.cashFlowMonths,
            workspace.receiptRows,
            workspace.paymentRows,
            cashFlowComputed.monthSummaries,
            cashFlowComputed.totalReceiptsAll,
            cashFlowComputed.totalPaymentsAll,
            cashFlowComputed.totalCashFlowAll,
            incomeStatement,
            workspace.currency
          );

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download =
      activeSection === 'commercial'
        ? 'commercial-budget.csv'
        : 'small-production-budget.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleResetWorkspace = () => {
    setWorkspace(DEFAULT_WORKSPACE_STATE);
    setConfirmReset(false);
  };

  const selectSection = (section: AppSection) => {
    setActiveSection(section);
    setMobileMenuOpen(false);
  };

  const selectProductionSubPage = (page: ProductionSubPage) => {
    setActiveSection('production');
    setActiveSubPage(page);
    setMobileMenuOpen(false);
  };

  const activeSubPageLabel =
    PRODUCTION_PAGE_NAV.find((p) => p.id === activeSubPage)?.label ?? '';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-white border-r border-slate-200 z-30">
        <div className="h-14 px-5 border-b border-slate-200 flex items-center">
          <span className="text-lg font-bold tracking-tight text-slate-900 font-display whitespace-nowrap shrink-0">
            VentureLedger
          </span>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-5 space-y-6">
          <div>
            <p className="px-2.5 text-xs font-medium text-slate-400 mb-2">
              Budget Sections
            </p>
            <nav aria-label="Main budget sections" className="space-y-1">
              <button
                type="button"
                onClick={() => selectSection('commercial')}
                className={`w-full flex items-center justify-between px-3 py-2.5 text-sm font-medium rounded-lg transition-colors cursor-pointer ${
                  activeSection === 'commercial'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <span className="flex items-center gap-2.5 whitespace-nowrap">
                  <ShoppingBag className="w-4 h-4 shrink-0" aria-hidden="true" />
                  Commercial
                </span>
                <span
                  className={`text-xs tabular-nums-strict ${
                    activeSection === 'commercial' ? 'text-slate-300' : 'text-slate-400'
                  }`}
                >
                  {formatCurrency(commercialGrandTotal, workspace.currency).replace(/\.00/, '')}
                </span>
              </button>

              <button
                type="button"
                onClick={() => selectSection('production')}
                className={`w-full flex items-center justify-between px-3 py-2.5 text-sm font-medium rounded-lg transition-colors cursor-pointer ${
                  activeSection === 'production'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <span className="flex items-center gap-2.5 whitespace-nowrap">
                  <Factory className="w-4 h-4 shrink-0" aria-hidden="true" />
                  Small Production
                </span>
                <span
                  className={`text-xs tabular-nums-strict ${
                    activeSection === 'production' ? 'text-slate-300' : 'text-slate-400'
                  }`}
                >
                  5 pages
                </span>
              </button>
            </nav>
          </div>

          <div>
            <p className="px-2.5 text-xs font-medium text-slate-400 mb-2">
              Small Production Pages
            </p>
            <nav aria-label="Small production pages" className="space-y-0.5 text-xs">
              {PRODUCTION_PAGE_NAV.map((page) => {
                const isSelected =
                  activeSection === 'production' && activeSubPage === page.id;
                return (
                  <button
                    key={page.id}
                    type="button"
                    onClick={() => selectProductionSubPage(page.id)}
                    className={`w-full text-left px-3 py-2 rounded-md transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-teal-50 text-teal-800 font-semibold'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    {page.label}
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        <div className="p-4 border-t border-slate-200 space-y-3">
          <div>
            <label htmlFor="currency-select" className="block text-xs font-medium text-slate-500 mb-1">
              Display Currency
            </label>
            <select
              id="currency-select"
              value={workspace.currency}
              onChange={(e) =>
                setWorkspace((prev) => ({
                  ...prev,
                  currency: e.target.value as CurrencyCode,
                }))
              }
              className="w-full px-2.5 py-1.5 text-xs font-medium text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
            >
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          {confirmReset ? (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleResetWorkspace}
                className="flex-1 py-1.5 text-xs font-medium text-white bg-red-700 hover:bg-red-800 rounded-lg transition-colors cursor-pointer"
              >
                Confirm Clear
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 rounded-lg cursor-pointer"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="w-full inline-flex items-center justify-center gap-1.5 py-1.5 px-3 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Clear All Data
            </button>
          )}
        </div>
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative w-72 max-w-[85vw] bg-white h-full border-r border-slate-200 flex flex-col z-50">
            <div className="h-14 px-4 border-b border-slate-200 flex items-center justify-between">
              <span className="text-lg font-bold tracking-tight text-slate-900 font-display">
                VentureLedger
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 space-y-5 flex-1 overflow-y-auto">
              <nav aria-label="Mobile sections" className="space-y-1">
                <button
                  type="button"
                  onClick={() => selectSection('commercial')}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 text-sm font-medium rounded-lg cursor-pointer ${
                    activeSection === 'commercial'
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                  Commercial Budget
                </button>
                <button
                  type="button"
                  onClick={() => selectSection('production')}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 text-sm font-medium rounded-lg cursor-pointer ${
                    activeSection === 'production'
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <Factory className="w-4 h-4" aria-hidden="true" />
                  Small Production
                </button>
              </nav>

              <div>
                <p className="px-2 text-xs font-medium text-slate-400 mb-1.5">
                  Small Production Pages
                </p>
                <div className="space-y-0.5 text-xs">
                  {PRODUCTION_PAGE_NAV.map((page) => {
                    const isSelected =
                      activeSection === 'production' && activeSubPage === page.id;
                    return (
                      <button
                        key={page.id}
                        type="button"
                        onClick={() => selectProductionSubPage(page.id)}
                        className={`w-full text-left px-3 py-2 rounded-md transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-teal-50 text-teal-800 font-semibold'
                            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                        }`}
                      >
                        {page.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200">
                <label htmlFor="mobile-currency-select" className="block text-xs font-medium text-slate-500 mb-1">
                  Display Currency
                </label>
                <select
                  id="mobile-currency-select"
                  value={workspace.currency}
                  onChange={(e) =>
                    setWorkspace((prev) => ({
                      ...prev,
                      currency: e.target.value as CurrencyCode,
                    }))
                  }
                  className="w-full px-2.5 py-2 text-xs font-medium text-slate-900 bg-slate-50 border border-slate-200 rounded-lg"
                >
                  {CURRENCIES.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="h-14 bg-white border-b border-slate-200 px-4 sm:px-8 flex items-center justify-between gap-4 sticky top-0 z-20">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm truncate">
              <span className="text-slate-400 hidden sm:inline">Workspace</span>
              <span className="text-slate-300 hidden sm:inline" aria-hidden="true">
                /
              </span>
              <span className="font-semibold text-slate-900 truncate">
                {activeSection === 'commercial'
                  ? 'Commercial Budget (Trading / Retail)'
                  : `Small Production / ${activeSubPageLabel}`}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            Export CSV
          </button>
        </header>

        {/* Compact mobile/tablet section switcher */}
        <div className="lg:hidden bg-white border-b border-slate-200 px-4 py-2">
          <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => selectSection('commercial')}
              className={`py-1.5 px-3 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                activeSection === 'commercial'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Commercial
            </button>
            <button
              type="button"
              onClick={() => selectSection('production')}
              className={`py-1.5 px-3 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                activeSection === 'production'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Small Production
            </button>
          </div>
        </div>

        <main className="flex-1 px-4 sm:px-8 py-6 sm:py-8 max-w-[1320px] w-full mx-auto">
          {activeSection === 'commercial' ? (
            <CommercialSection
              items={workspace.commercialItems}
              currency={workspace.currency}
              currencyPrefix={currencyPrefix}
              onAdd={handleAddCommercial}
              onUpdate={handleUpdateCommercial}
              onRemove={handleRemoveCommercial}
              onClearAll={handleClearCommercial}
            />
          ) : (
            <SmallProductionSection
              activeSubPage={activeSubPage}
              onSelectSubPage={selectProductionSubPage}
              currency={workspace.currency}
              currencyPrefix={currencyPrefix}
              investmentItems={workspace.investmentItems}
              fixedCostItems={workspace.fixedCostItems}
              variableCostItems={workspace.variableCostItems}
              cashFlowDescription={workspace.cashFlowDescription}
              cashFlowOpeningBalance={workspace.cashFlowOpeningBalance}
              hasImportableCosts={hasImportableCosts}
              cashFlowMonths={workspace.cashFlowMonths}
              receiptRows={workspace.receiptRows}
              paymentRows={workspace.paymentRows}
              monthSummaries={cashFlowComputed.monthSummaries}
              totalReceiptsAll={cashFlowComputed.totalReceiptsAll}
              totalPaymentsAll={cashFlowComputed.totalPaymentsAll}
              totalCashFlowAll={cashFlowComputed.totalCashFlowAll}
              finalClosingBalance={cashFlowComputed.finalClosingBalance}
              incomeStatement={incomeStatement}
              onAddInvestment={handleAddInvestment}
              onUpdateInvestment={handleUpdateInvestment}
              onRemoveInvestment={handleRemoveInvestment}
              onClearInvestments={handleClearInvestments}
              onAddFixedCost={handleAddFixedCost}
              onUpdateFixedCost={handleUpdateFixedCost}
              onRemoveFixedCost={handleRemoveFixedCost}
              onClearFixedCosts={handleClearFixedCosts}
              onAddVariableCost={handleAddVariableCost}
              onUpdateVariableCost={handleUpdateVariableCost}
              onRemoveVariableCost={handleRemoveVariableCost}
              onClearVariableCosts={handleClearVariableCosts}
              onUpdateCashFlowDescription={handleUpdateCashFlowDescription}
              onUpdateCashFlowOpeningBalance={handleUpdateCashFlowOpeningBalance}
              onSetCashFlowMonthCount={handleSetCashFlowMonthCount}
              onUpdateMonthName={handleUpdateMonthName}
              onAddCashFlowMonth={handleAddCashFlowMonth}
              onRemoveCashFlowMonth={handleRemoveCashFlowMonth}
              onAddReceiptRow={handleAddReceiptRow}
              onUpdateReceiptLabel={handleUpdateReceiptLabel}
              onUpdateReceiptValue={handleUpdateReceiptValue}
              onRemoveReceiptRow={handleRemoveReceiptRow}
              onAddPaymentRow={handleAddPaymentRow}
              onImportFromCostTables={handleImportFromCostTables}
              onUpdatePaymentLabel={handleUpdatePaymentLabel}
              onUpdatePaymentCategory={handleUpdatePaymentCategory}
              onUpdatePaymentValue={handleUpdatePaymentValue}
              onRemovePaymentRow={handleRemovePaymentRow}
              onUpdateVentureTitle={handleUpdateVentureTitle}
              onUpdateDepreciationMode={handleUpdateDepreciationMode}
              onUpdateDepreciationPercent={handleUpdateDepreciationPercent}
              onUpdateTaxAmount={handleUpdateTaxAmount}
              onUpdateDrawingsDividends={handleUpdateDrawingsDividends}
            />
          )}
        </main>
      </div>
    </div>
  );
}
