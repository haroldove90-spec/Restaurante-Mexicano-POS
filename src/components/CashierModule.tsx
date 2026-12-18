import React, { useMemo, useState } from 'react';
import {
  CreditCard,
  ShoppingBag,
  UtensilsCrossed,
  Vault,
  Plus,
  Trash2,
  Printer,
  CheckCircle2,
  Lock,
  Unlock,
} from 'lucide-react';
import { Expense, Order, UserRole } from '../types/pos';
import { formatMXN, ROLE_META } from '../data/seedData';
import { usePOS } from '../context/POSContext';
import { CheckoutModal } from './CheckoutModal';

export const CobroModule: React.FC<{ role: UserRole }> = ({ role }) => {
  const { state } = usePOS();
  const [filter, setFilter] = useState<'all' | 'por_cobrar' | 'mesa' | 'llevar'>('all');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const unpaidOrders = useMemo(() => {
    return state.orders
      .filter((o) => o.status !== 'pagada' && o.items.length > 0)
      .filter((o) => {
        if (filter === 'por_cobrar') return o.status === 'por_cobrar';
        if (filter === 'mesa') return o.type === 'mesa';
        if (filter === 'llevar') return o.type === 'llevar';
        return true;
      })
      .sort((a, b) => {
        if (a.status === 'por_cobrar' && b.status !== 'por_cobrar') return -1;
        if (b.status === 'por_cobrar' && a.status !== 'por_cobrar') return 1;
        return b.createdAt - a.createdAt;
      });
  }, [state.orders, filter]);

  return (
    <div className="w-full space-y-5 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[#1D2630]">
            Cobro Rápido / Cuentas Activas
          </h1>
          <p className="mt-0.5 text-xs text-slate-500">
            {unpaidOrders.length} cuentas abiertas listas para liquidar
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1">
          {(
            [
              { id: 'all', label: 'Todas' },
              { id: 'por_cobrar', label: 'Por cobrar' },
              { id: 'mesa', label: 'Mesas' },
              { id: 'llevar', label: 'Para llevar' },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition cursor-pointer whitespace-nowrap ${
                filter === f.id
                  ? 'bg-[#1D3A40] text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {unpaidOrders.length === 0 ? (
        <div className="flex min-h-[260px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
          <CheckCircle2 className="mb-2 h-10 w-10 text-[#12B76A]" />
          <p className="text-sm font-bold text-[#1D2630]">
            No hay cuentas pendientes en este filtro
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {unpaidOrders.map((ord) => {
            const isReadyToPay = ord.status === 'por_cobrar';
            return (
              <div
                key={ord.id}
                className={`flex flex-col justify-between rounded-2xl border-2 bg-white p-5 shadow-xs ${
                  isReadyToPay ? 'border-[#2563EB]/60 bg-[#F8FAFF]' : 'border-slate-200'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`flex h-10 w-10 items-center justify-center rounded-xl text-white ${
                          ord.type === 'llevar' ? 'bg-[#8B44D6]' : isReadyToPay ? 'bg-[#2563EB]' : 'bg-[#1D3A40]'
                        }`}
                      >
                        {ord.type === 'llevar' ? (
                          <ShoppingBag className="h-5 w-5" />
                        ) : (
                          <UtensilsCrossed className="h-5 w-5" />
                        )}
                      </div>
                      <div>
                        <div className="font-display text-base font-extrabold text-[#1D2630]">
                          {ord.tableNumber ? `Mesa ${ord.tableNumber}` : ord.customerName || 'Para Llevar'}
                        </div>
                        <div className="text-xs text-slate-500">
                          {ord.folio} · {ord.waiterName}
                        </div>
                      </div>
                    </div>
                    {isReadyToPay && (
                      <span className="rounded-lg bg-[#2563EB] px-2.5 py-1 text-[11px] font-bold text-white">
                        Por cobrar
                      </span>
                    )}
                  </div>

                  <div className="mt-4 space-y-1 border-t border-slate-100 pt-3 text-xs text-slate-600">
                    {ord.items.slice(0, 4).map((i) => (
                      <div key={i.lineId} className="flex justify-between gap-2">
                        <span className="truncate">
                          {i.qty}× {i.name}
                        </span>
                        <span className="font-mono tabular-nums shrink-0">
                          {formatMXN(i.qty * i.price)}
                        </span>
                      </div>
                    ))}
                    {ord.items.length > 4 && (
                      <div className="text-[11px] text-slate-400">
                        + {ord.items.length - 4} platillos más
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-200 pt-3">
                  <div>
                    <div className="text-[11px] text-slate-500">Total (c/ IVA)</div>
                    <div className="font-mono text-lg font-extrabold text-[#1D2630] tabular-nums">
                      {formatMXN(ord.total)}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedOrder(ord)}
                    className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#12B76A] px-4 text-xs font-bold text-white hover:bg-[#0F9F5B] transition cursor-pointer"
                  >
                    <CreditCard className="h-4 w-4" />
                    <span>Cobrar</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {selectedOrder && (
        <CheckoutModal
          order={selectedOrder}
          cashierName={ROLE_META[role].defaultUser}
          onClose={() => setSelectedOrder(null)}
          onPaid={() => setSelectedOrder(null)}
        />
      )}
    </div>
  );
};

export const CajaModule: React.FC<{ role: UserRole }> = ({ role }) => {
  const { state, openShift, closeShift, addExpense, deleteExpense } = usePOS();
  const [floatInput, setFloatInput] = useState(String(state.shift.initialFloat));
  const [shiftName, setShiftName] = useState<'Comida' | 'Cena'>('Comida');
  const [countedCash, setCountedCash] = useState('');
  const [expConcept, setExpConcept] = useState('');
  const [expCategory, setExpCategory] = useState<Expense['category']>('Hielo');
  const [expAmount, setExpAmount] = useState('');

  const totalsByMethod = useMemo(() => {
    const res = { efectivo: 0, tarjeta: 0, transferencia: 0, mixto: 0, tips: 0, grand: 0 };
    state.transactions.forEach((tx) => {
      res.tips += tx.tip;
      res.grand += tx.total;
      if (tx.paymentMethod === 'mixto' && tx.mixedBreakdown) {
        res.efectivo += tx.mixedBreakdown.efectivo;
        res.tarjeta += tx.mixedBreakdown.tarjeta;
        res.transferencia += tx.mixedBreakdown.transferencia;
        res.mixto += tx.total;
      } else {
        res[tx.paymentMethod] += tx.total;
      }
    });
    return res;
  }, [state.transactions]);

  const totalExpenses = state.expenses.reduce((acc, e) => acc + e.amount, 0);
  const expectedCash = state.shift.initialFloat + totalsByMethod.efectivo - totalExpenses;
  const countedNum = parseFloat(countedCash);
  const diff = !isNaN(countedNum) ? countedNum - expectedCash : null;

  const handleAddExpense = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(expAmount);
    if (!expConcept.trim() || isNaN(amt) || amt <= 0) return;
    addExpense({
      concept: expConcept.trim(),
      category: expCategory,
      amount: amt,
      createdBy: ROLE_META[role].defaultUser,
    });
    setExpConcept('');
    setExpAmount('');
  };

  return (
    <div className="w-full space-y-5 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[#1D2630]">
            Apertura y Corte de Caja
          </h1>
          <p className="mt-0.5 text-xs text-slate-500">
            {state.shift.isOpen
              ? `Turno ${state.shift.shiftName} abierto por ${state.shift.openedBy}`
              : 'Turno cerrado — Abre caja para iniciar operaciones'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 text-xs font-bold text-[#1D3A40] hover:bg-slate-50 cursor-pointer"
        >
          <Printer className="h-4 w-4" />
          <span>Imprimir Corte</span>
        </button>
      </div>

      {/* Shift Open / Summary Card */}
      <div className="printable-area grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="text-[11px] font-semibold text-slate-500">Fondo Inicial</div>
          <div className="mt-1 font-mono text-xl font-extrabold text-[#1D2630] tabular-nums">
            {formatMXN(state.shift.initialFloat)}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="text-[11px] font-semibold text-slate-500">Ventas Efectivo</div>
          <div className="mt-1 font-mono text-xl font-extrabold text-[#12B76A] tabular-nums">
            {formatMXN(totalsByMethod.efectivo)}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="text-[11px] font-semibold text-slate-500">Tarjeta / Transf.</div>
          <div className="mt-1 font-mono text-xl font-extrabold text-[#2563EB] tabular-nums">
            {formatMXN(totalsByMethod.tarjeta + totalsByMethod.transferencia)}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="text-[11px] font-semibold text-slate-500">Gastos Menores</div>
          <div className="mt-1 font-mono text-xl font-extrabold text-[#C62828] tabular-nums">
            -{formatMXN(totalExpenses)}
          </div>
        </div>
        <div className="rounded-2xl bg-[#1D3A40] p-4 text-white">
          <div className="text-[11px] font-semibold text-teal-100/80">Efectivo Esperado</div>
          <div className="mt-1 font-mono text-xl font-extrabold tabular-nums">
            {formatMXN(expectedCash)}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        {/* Gastos Menores */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-[#1D2630]">
              Registro de Gastos Menores
            </h2>
            <span className="font-mono text-xs font-bold text-[#C62828] tabular-nums">
              Total: {formatMXN(totalExpenses)}
            </span>
          </div>

          <form onSubmit={handleAddExpense} className="grid grid-cols-1 gap-2 sm:grid-cols-12">
            <input
              type="text"
              placeholder="Ej. Bolsa de hielo, limones..."
              value={expConcept}
              onChange={(e) => setExpConcept(e.target.value)}
              className="rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-sm outline-none focus:border-[#1D3A40] sm:col-span-5"
            />
            <select
              value={expCategory}
              onChange={(e) => setExpCategory(e.target.value as Expense['category'])}
              className="rounded-xl border border-slate-200 bg-[#F8FAFC] px-2.5 py-2 text-xs font-semibold outline-none sm:col-span-3"
            >
              <option value="Hielo">Hielo</option>
              <option value="Verdura/Limón">Verdura/Limón</option>
              <option value="Desechables">Desechables</option>
              <option value="Limpieza">Limpieza</option>
              <option value="Otro">Otro</option>
            </select>
            <input
              type="number"
              min="1"
              step="0.01"
              placeholder="$"
              value={expAmount}
              onChange={(e) => setExpAmount(e.target.value)}
              className="rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-2 font-mono text-sm outline-none focus:border-[#1D3A40] sm:col-span-2"
            />
            <button
              type="submit"
              className="flex items-center justify-center rounded-xl bg-[#E55A3C] py-2 text-xs font-bold text-white hover:bg-[#CF492D] cursor-pointer sm:col-span-2"
            >
              <Plus className="h-4 w-4" />
            </button>
          </form>

          <div className="divide-y divide-slate-100">
            {state.expenses.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-400">
                Sin gastos menores registrados en este turno
              </p>
            ) : (
              state.expenses.map((exp) => (
                <div key={exp.id} className="flex items-center justify-between gap-2 py-2.5">
                  <div>
                    <div className="text-sm font-semibold text-[#1D2630]">{exp.concept}</div>
                    <div className="text-[11px] text-slate-500">
                      {exp.category} · {exp.createdBy}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm font-bold text-[#C62828] tabular-nums">
                      -{formatMXN(exp.amount)}
                    </span>
                    <button
                      type="button"
                      onClick={() => deleteExpense(exp.id)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                      aria-label="Eliminar gasto"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Apertura / Cierre de Turno */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
          <div className="flex items-center gap-2">
            <Vault className="h-5 w-5 text-[#1D3A40]" />
            <h2 className="font-display text-base font-bold text-[#1D2630]">
              {state.shift.isOpen ? 'Cierre / Corte de Turno' : 'Apertura de Turno'}
            </h2>
          </div>

          {state.shift.isOpen ? (
            <div className="space-y-4">
              <div className="rounded-xl bg-[#F8FAFC] p-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-600">Propinas acumuladas</span>
                  <span className="font-mono font-bold text-[#12B76A] tabular-nums">
                    {formatMXN(totalsByMethod.tips)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Venta total del turno</span>
                  <span className="font-mono font-bold text-[#1D2630] tabular-nums">
                    {formatMXN(totalsByMethod.grand)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-slate-200 pt-2">
                  <span className="font-bold text-[#1D2630]">Efectivo que debe haber</span>
                  <span className="font-mono font-extrabold text-[#1D3A40] tabular-nums">
                    {formatMXN(expectedCash)}
                  </span>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Efectivo contado en caja ($)
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={countedCash}
                  onChange={(e) => setCountedCash(e.target.value)}
                  placeholder={expectedCash.toFixed(2)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-mono text-lg font-bold outline-none focus:border-[#1D3A40] tabular-nums"
                />
                {diff !== null && (
                  <div
                    className={`mt-2 text-xs font-bold ${
                      Math.abs(diff) < 0.5
                        ? 'text-[#0F8B4F]'
                        : diff > 0
                          ? 'text-[#2563EB]'
                          : 'text-red-600'
                    }`}
                  >
                    {Math.abs(diff) < 0.5
                      ? 'Caja cuadrada sin diferencia'
                      : diff > 0
                        ? `Sobrante: ${formatMXN(diff)}`
                        : `Faltante: ${formatMXN(Math.abs(diff))}`}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => closeShift(isNaN(countedNum) ? expectedCash : countedNum)}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#1D2630] text-sm font-bold text-white hover:bg-[#111820] cursor-pointer"
              >
                <Lock className="h-4 w-4" />
                <span>Cerrar Turno y Guardar Corte</span>
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Turno
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(['Comida', 'Cena'] as const).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setShiftName(s)}
                      className={`rounded-xl py-2.5 text-sm font-bold cursor-pointer ${
                        shiftName === s
                          ? 'bg-[#1D3A40] text-white'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      Turno {s}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Fondo Inicial de Caja ($)
                </label>
                <input
                  type="number"
                  min="0"
                  value={floatInput}
                  onChange={(e) => setFloatInput(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-mono text-lg font-bold outline-none focus:border-[#12B76A]"
                />
              </div>
              <button
                type="button"
                onClick={() =>
                  openShift(
                    Math.max(0, parseFloat(floatInput) || 0),
                    shiftName,
                    ROLE_META[role].defaultUser
                  )
                }
                className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#12B76A] text-sm font-bold text-white hover:bg-[#0F9F5B] cursor-pointer"
              >
                <Unlock className="h-4 w-4" />
                <span>Abrir Caja e Iniciar Turno</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
