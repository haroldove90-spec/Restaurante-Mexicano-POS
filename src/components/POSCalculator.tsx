import React, { useState } from 'react';
import { Delete, Calculator, Banknote } from 'lucide-react';
import { formatMXN } from '../data/seedData';

interface POSCalculatorProps {
  orderTotal: number;
  onApplyQuickCash?: (amount: number) => void;
  compact?: boolean;
}

export const POSCalculator: React.FC<POSCalculatorProps> = ({
  orderTotal,
  onApplyQuickCash,
  compact = false,
}) => {
  const [display, setDisplay] = useState<string>('0');
  const [prevVal, setPrevVal] = useState<number | null>(null);
  const [op, setOp] = useState<string | null>(null);
  const [resetNext, setResetNext] = useState(false);

  const numericDisplay = parseFloat(display) || 0;
  const change = orderTotal > 0 && numericDisplay >= orderTotal ? numericDisplay - orderTotal : null;

  const handleDigit = (d: string) => {
    if (resetNext) {
      setDisplay(d === '.' ? '0.' : d);
      setResetNext(false);
      return;
    }
    if (d === '.' && display.includes('.')) return;
    if (display === '0' && d !== '.') {
      setDisplay(d);
    } else if (display.length < 10) {
      setDisplay(display + d);
    }
  };

  const calculate = (a: number, b: number, operator: string): number => {
    switch (operator) {
      case '+':
        return a + b;
      case '-':
        return a - b;
      case '×':
        return a * b;
      case '÷':
        return b === 0 ? 0 : a / b;
      default:
        return b;
    }
  };

  const handleOp = (nextOp: string) => {
    const current = parseFloat(display) || 0;
    if (prevVal !== null && op && !resetNext) {
      const result = calculate(prevVal, current, op);
      const formatted = Number(result.toFixed(2)).toString();
      setDisplay(formatted);
      setPrevVal(result);
    } else {
      setPrevVal(current);
    }
    setOp(nextOp);
    setResetNext(true);
  };

  const handleEquals = () => {
    if (prevVal === null || !op) return;
    const current = parseFloat(display) || 0;
    const result = calculate(prevVal, current, op);
    setDisplay(Number(result.toFixed(2)).toString());
    setPrevVal(null);
    setOp(null);
    setResetNext(true);
  };

  const handleClear = () => {
    setDisplay('0');
    setPrevVal(null);
    setOp(null);
    setResetNext(false);
  };

  const handleBackspace = () => {
    if (resetNext || display.length <= 1) {
      setDisplay('0');
      setResetNext(false);
    } else {
      setDisplay(display.slice(0, -1));
    }
  };

  const quickBills = [50, 100, 200, 500];

  const handleQuickBill = (amount: number) => {
    setDisplay(amount.toFixed(2));
    setPrevVal(null);
    setOp(null);
    setResetNext(true);
    if (onApplyQuickCash) onApplyQuickCash(amount);
  };

  return (
    <div className={`rounded-xl border border-slate-200 bg-[#F8FAFC] ${compact ? 'p-2.5' : 'p-3'}`}>
      {/* Display Header */}
      <div className="mb-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-600">
          <Calculator className="h-3.5 w-3.5 text-[#1D3A40]" />
          <span>Calculadora / Cambio</span>
        </div>
        {op && prevVal !== null && (
          <span className="font-mono text-[11px] text-slate-400 tabular-nums">
            {prevVal} {op}
          </span>
        )}
      </div>

      {/* Numeric Readout */}
      <div className="mb-2 flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-1.5">
        <span className="text-[11px] font-medium text-slate-400">$</span>
        <span className="font-mono text-lg font-bold text-[#1D2630] tabular-nums truncate">
          {display}
        </span>
      </div>

      {/* Live Change Strip when amount >= total */}
      {change !== null && (
        <div className="mb-2 flex items-center justify-between rounded-lg bg-[#EBFBF2] px-2.5 py-1 text-xs font-semibold text-[#0F8B4F]">
          <span className="flex items-center gap-1">
            <Banknote className="h-3.5 w-3.5" />
            Cambio
          </span>
          <span className="font-mono tabular-nums">{formatMXN(change)}</span>
        </div>
      )}

      {/* Quick Cash Bill Buttons */}
      <div className="mb-2 grid grid-cols-5 gap-1">
        {orderTotal > 0 && (
          <button
            type="button"
            onClick={() => handleQuickBill(Number(orderTotal.toFixed(2)))}
            className="rounded-md bg-[#1D3A40] px-1 py-1.5 text-[10px] font-bold text-white hover:bg-[#142B30] transition cursor-pointer whitespace-nowrap"
          >
            Exacto
          </button>
        )}
        {quickBills.map((bill) => (
          <button
            key={bill}
            type="button"
            onClick={() => handleQuickBill(bill)}
            className={`rounded-md border border-slate-200 bg-white px-1 py-1.5 text-[10px] font-semibold text-[#1D3A40] hover:bg-slate-100 transition cursor-pointer tabular-nums ${
              orderTotal <= 0 ? 'col-span-1' : ''
            }`}
          >
            ${bill}
          </button>
        ))}
        {orderTotal <= 0 && (
          <button
            type="button"
            onClick={() => handleQuickBill(1000)}
            className="rounded-md border border-slate-200 bg-white px-1 py-1.5 text-[10px] font-semibold text-[#1D3A40] hover:bg-slate-100 transition cursor-pointer tabular-nums"
          >
            $1000
          </button>
        )}
      </div>

      {/* Calculator Keypad */}
      <div className="grid grid-cols-4 gap-1.5">
        {['7', '8', '9', '÷', '4', '5', '6', '×', '1', '2', '3', '-', '0', '.', 'C', '+'].map(
          (key) => {
            const isOp = ['÷', '×', '-', '+'].includes(key);
            const isClear = key === 'C';
            return (
              <button
                key={key}
                type="button"
                onClick={() => {
                  if (isClear) handleClear();
                  else if (isOp) handleOp(key);
                  else handleDigit(key);
                }}
                className={`flex h-9 items-center justify-center rounded-lg text-sm font-bold transition active:scale-95 cursor-pointer tabular-nums ${
                  isClear
                    ? 'bg-red-50 text-red-600 hover:bg-red-100 border border-red-200/70'
                    : isOp
                      ? 'bg-[#1D3A40]/10 text-[#1D3A40] hover:bg-[#1D3A40]/20'
                      : 'bg-white text-[#1D2630] border border-slate-200 hover:bg-slate-100'
                }`}
              >
                {key}
              </button>
            );
          }
        )}
        <button
          type="button"
          onClick={handleBackspace}
          aria-label="Borrar dígito"
          className="col-span-2 flex h-9 items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-600 hover:bg-slate-100 active:scale-95 transition cursor-pointer"
        >
          <Delete className="h-4 w-4" />
          <span>Borrar</span>
        </button>
        <button
          type="button"
          onClick={handleEquals}
          className="col-span-2 flex h-9 items-center justify-center rounded-lg bg-[#E55A3C] text-sm font-bold text-white hover:bg-[#CF492D] active:scale-95 transition cursor-pointer"
        >
          =
        </button>
      </div>
    </div>
  );
};
