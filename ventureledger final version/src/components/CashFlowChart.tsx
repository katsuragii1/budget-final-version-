import React, { useState } from 'react';
import { ComputedMonthSummary, CurrencyCode } from '../types/budget';
import { formatCurrency } from '../utils/calculations';

interface CashFlowChartProps {
  monthSummaries: ComputedMonthSummary[];
  currency: CurrencyCode;
}

export function CashFlowChart({ monthSummaries, currency }: CashFlowChartProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (monthSummaries.length === 0) return null;

  const width = 760;
  const height = 220;
  const padLeft = 78;
  const padRight = 24;
  const padTop = 20;
  const padBottom = 34;
  const plotWidth = width - padLeft - padRight;
  const plotHeight = height - padTop - padBottom;

  const allValues = monthSummaries.flatMap((m) => [
    m.totalReceipts,
    m.totalPayments,
    m.closingBalance,
    0,
  ]);
  const rawMax = Math.max(...allValues, 100);
  const rawMin = Math.min(...allValues, 0);
  const range = rawMax - rawMin || 1;

  const yFor = (val: number) => {
    return padTop + ((rawMax - val) / range) * plotHeight;
  };

  const zeroY = yFor(0);
  const slotWidth = plotWidth / monthSummaries.length;
  const barWidth = Math.min(20, Math.max(6, slotWidth * 0.24));

  const linePoints = monthSummaries
    .map((m, i) => {
      const x = padLeft + i * slotWidth + slotWidth / 2;
      const y = yFor(m.closingBalance);
      return `${x},${y}`;
    })
    .join(' ');

  const ticks = [rawMax, rawMax - range * 0.5, rawMin].map((v) => ({
    value: v,
    y: yFor(v),
  }));

  const activeRow = hoveredIdx !== null ? monthSummaries[hoveredIdx] : null;

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">
            Receipts, Payments &amp; Closing Balance Trajectory
          </h3>
          <p className="text-xs text-slate-500">
            Hover any month column to inspect cash totals.
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs text-slate-600 shrink-0">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-emerald-600 inline-block" aria-hidden="true" />
            Receipts (A)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-rose-400 inline-block" aria-hidden="true" />
            Payments (B)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-amber-600 inline-block" aria-hidden="true" />
            Closing Balance
          </span>
        </div>
      </div>

      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full min-w-[520px] h-auto select-none"
          role="img"
          aria-label="Cash flow receipts, payments, and closing balance chart"
        >
          {ticks.map((tick, idx) => (
            <g key={idx}>
              <line
                x1={padLeft}
                x2={width - padRight}
                y1={tick.y}
                y2={tick.y}
                stroke="#E2E8F0"
                strokeDasharray="3 3"
              />
              <text
                x={padLeft - 8}
                y={tick.y + 4}
                textAnchor="end"
                className="fill-slate-400 text-[10px] font-mono"
              >
                {formatCurrency(tick.value, currency).replace(/\.00/, '')}
              </text>
            </g>
          ))}

          <line
            x1={padLeft}
            x2={width - padRight}
            y1={zeroY}
            y2={zeroY}
            stroke="#94A3B8"
            strokeWidth={1}
          />

          {monthSummaries.map((m, i) => {
            const centerX = padLeft + i * slotWidth + slotWidth / 2;
            const incomeTop = yFor(m.totalReceipts);
            const incomeHeight = Math.max(0, zeroY - incomeTop);
            const spendTop = yFor(m.totalPayments);
            const spendHeight = Math.max(0, zeroY - spendTop);
            const isHovered = hoveredIdx === i;
            const shortLabel =
              m.name.length > 8 ? `${m.name.slice(0, 7)}…` : m.name || `M${i + 1}`;

            return (
              <g
                key={m.id}
                onMouseEnter={() => setHoveredIdx(i)}
                onMouseLeave={() => setHoveredIdx(null)}
                className="cursor-pointer"
              >
                <rect
                  x={padLeft + i * slotWidth}
                  y={padTop}
                  width={slotWidth}
                  height={plotHeight}
                  fill={isHovered ? '#F8FAFC' : 'transparent'}
                />
                <rect
                  x={centerX - barWidth - 1.5}
                  y={incomeTop}
                  width={barWidth}
                  height={incomeHeight}
                  rx={2}
                  fill="#059669"
                  opacity={hoveredIdx === null || isHovered ? 0.9 : 0.45}
                />
                <rect
                  x={centerX + 1.5}
                  y={spendTop}
                  width={barWidth}
                  height={spendHeight}
                  rx={2}
                  fill="#FB7185"
                  opacity={hoveredIdx === null || isHovered ? 0.9 : 0.45}
                />
                <text
                  x={centerX}
                  y={height - 10}
                  textAnchor="middle"
                  className={`text-[10px] ${
                    isHovered ? 'fill-slate-900 font-semibold' : 'fill-slate-500'
                  }`}
                >
                  {shortLabel}
                </text>
              </g>
            );
          })}

          <polyline
            fill="none"
            stroke="#D97706"
            strokeWidth={2.25}
            strokeLinejoin="round"
            strokeLinecap="round"
            points={linePoints}
          />

          {monthSummaries.map((m, i) => {
            const cx = padLeft + i * slotWidth + slotWidth / 2;
            const cy = yFor(m.closingBalance);
            const isHovered = hoveredIdx === i;
            return (
              <circle
                key={m.id}
                cx={cx}
                cy={cy}
                r={isHovered ? 4.5 : 3.25}
                fill={
                  m.closingBalance > 0.004
                    ? '#15803D'
                    : m.closingBalance < -0.004
                      ? '#B91C1C'
                      : '#475569'
                }
                stroke="#FFFFFF"
                strokeWidth={1.5}
                className="pointer-events-none"
              />
            );
          })}
        </svg>
      </div>

      <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600 min-h-[28px]">
        {activeRow ? (
          <>
            <span className="font-semibold text-slate-900">{activeRow.name}</span>
            <div className="flex flex-wrap items-center gap-4 tabular-nums-strict">
              <span>
                Receipts: <strong className="text-emerald-700">{formatCurrency(activeRow.totalReceipts, currency)}</strong>
              </span>
              <span>
                Payments: <strong className="text-rose-700">{formatCurrency(activeRow.totalPayments, currency)}</strong>
              </span>
              <span>
                Closing:{' '}
                <strong
                  className={
                    activeRow.closingBalance > 0.004
                      ? 'text-green-700'
                      : activeRow.closingBalance < -0.004
                        ? 'text-red-700'
                        : 'text-slate-900'
                  }
                >
                  {formatCurrency(activeRow.closingBalance, currency)}
                </strong>
              </span>
            </div>
          </>
        ) : (
          <span className="text-slate-400">
            Hover over any month bar above to inspect receipts, payments, and closing balance.
          </span>
        )}
      </div>
    </div>
  );
}
