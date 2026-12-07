import React, { useEffect, useState } from 'react';

interface NumericCellProps {
  id?: string;
  value: number;
  onChange: (value: number) => void;
  ariaLabel: string;
  prefix?: string;
  suffix?: string;
  isInteger?: boolean;
  onEnter?: () => void;
  className?: string;
  inputClassName?: string;
}

export function NumericCell({
  id,
  value,
  onChange,
  ariaLabel,
  prefix,
  suffix,
  isInteger = false,
  onEnter,
  className = '',
  inputClassName = '',
}: NumericCellProps) {
  const [isFocused, setIsFocused] = useState(false);
  const [draft, setDraft] = useState('');

  const formatDisplay = (num: number) => {
    if (isInteger) {
      return Math.round(num).toLocaleString('en-US');
    }
    return num.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  useEffect(() => {
    if (!isFocused) {
      setDraft(formatDisplay(value));
    }
  }, [value, isFocused, isInteger]);

  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    setIsFocused(true);
    const raw = value === 0 ? '' : isInteger ? String(Math.round(value)) : String(value);
    setDraft(raw);
    requestAnimationFrame(() => {
      e.target.select();
    });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    // Allow digits, optional single decimal point (unless integer)
    const regex = isInteger ? /^\d*$/ : /^\d*\.?\d*$/;
    if (!regex.test(raw)) return;

    setDraft(raw);
    if (raw === '' || raw === '.') {
      onChange(0);
      return;
    }
    const parsed = isInteger ? parseInt(raw, 10) : parseFloat(raw);
    if (!Number.isNaN(parsed) && Number.isFinite(parsed)) {
      onChange(Math.max(0, parsed));
    }
  };

  const handleBlur = () => {
    setIsFocused(false);
    setDraft(formatDisplay(value));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.currentTarget.blur();
      onEnter?.();
    }
  };

  return (
    <div className={`relative flex items-center ${className}`}>
      {prefix && (
        <span className="pointer-events-none select-none pl-2.5 text-xs text-slate-400 tabular-nums-strict">
          {prefix}
        </span>
      )}
      <input
        id={id}
        type="text"
        inputMode={isInteger ? 'numeric' : 'decimal'}
        aria-label={ariaLabel}
        value={isFocused ? draft : formatDisplay(value)}
        placeholder={isInteger ? '0' : '0.00'}
        onFocus={handleFocus}
        onChange={handleChange}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        className={`w-full bg-transparent py-1.5 pr-2.5 text-right text-sm text-slate-900 tabular-nums-strict rounded-md border border-transparent hover:border-slate-200 focus:border-teal-700 focus:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-700/20 transition-colors ${
          prefix ? 'pl-1.5' : 'pl-2.5'
        } ${suffix ? 'pr-1.5' : 'pr-2.5'} ${inputClassName}`}
      />
      {suffix && (
        <span className="pointer-events-none select-none pr-2.5 text-xs text-slate-400">
          {suffix}
        </span>
      )}
    </div>
  );
}
