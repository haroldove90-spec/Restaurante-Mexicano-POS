import React, { useMemo, useState } from 'react';
import {
  UserPlus,
  Trash2,
  X,
  Printer,
  RotateCcw,
  Banknote,
  CreditCard,
  Smartphone,
} from 'lucide-react';
import { StaffMember, UserRole } from '../types/pos';
import { formatMXN, ROLE_META } from '../data/seedData';
import { usePOS } from '../context/POSContext';

export const StaffModule: React.FC = () => {
  const { state, saveStaffMember, deleteStaffMember, toggleStaffActive } = usePOS();
  const [editing, setEditing] = useState<StaffMember | null>(null);

  const openNew = () => {
    setEditing({
      id: `st-${Date.now()}`,
      name: '',
      role: 'mesero',
      phone: '',
      shift: 'Vespertino',
      active: true,
      pin: '',
    });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.name.trim()) return;
    saveStaffMember({ ...editing, name: editing.name.trim() });
    setEditing(null);
  };

  return (
    <div className="w-full space-y-5 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[#1D2630]">
            Personal & Control de Usuarios
          </h1>
          <p className="mt-0.5 text-xs text-slate-500">
            {state.staff.length} empleados · {state.staff.filter((s) => s.active).length} activos
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#E55A3C] px-4 text-xs font-bold text-white hover:bg-[#CF492D] cursor-pointer"
        >
          <UserPlus className="h-4 w-4" />
          <span>Alta de Empleado</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {state.staff.map((m) => {
          const meta = ROLE_META[m.role];
          return (
            <div
              key={m.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-base font-extrabold text-white"
                    style={{ backgroundColor: meta.iconBg }}
                  >
                    {m.name.slice(0, 1).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <div className="font-display text-base font-bold text-[#1D2630] truncate">
                      {m.name}
                    </div>
                    <div className="text-xs font-semibold text-slate-500">
                      {meta.label} · {m.shift}
                    </div>
                    {m.phone && (
                      <div className="mt-0.5 font-mono text-[11px] text-slate-400">
                        {m.phone}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => toggleStaffActive(m.id)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-bold cursor-pointer ${
                    m.active ? 'bg-[#EBFBF2] text-[#0F8B4F]' : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {m.active ? 'Activo' : 'Inactivo'}
                </button>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setEditing(m)}
                    className="text-xs font-bold text-[#1D3A40] hover:underline cursor-pointer"
                  >
                    Editar
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteStaffMember(m.id)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                    aria-label="Eliminar empleado"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {editing && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          onClick={() => setEditing(null)}
        >
          <form
            onSubmit={handleSave}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md space-y-4 rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[#1D2630]">
                {state.staff.some((s) => s.id === editing.id) ? 'Editar Empleado' : 'Alta de Empleado'}
              </h2>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Nombre completo</label>
              <input
                required
                type="text"
                value={editing.name}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Rol / Permiso</label>
                <select
                  value={editing.role}
                  onChange={(e) => setEditing({ ...editing, role: e.target.value as UserRole })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="admin">Administrador / Dueño</option>
                  <option value="mesero">Mesero</option>
                  <option value="cocina">Cocina / Barra</option>
                  <option value="cajero">Cajero / Mostrador</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Turno</label>
                <select
                  value={editing.shift}
                  onChange={(e) =>
                    setEditing({ ...editing, shift: e.target.value as StaffMember['shift'] })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="Matutino">Matutino</option>
                  <option value="Vespertino">Vespertino</option>
                  <option value="Mixto">Mixto</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Teléfono</label>
                <input
                  type="tel"
                  value={editing.phone}
                  onChange={(e) => setEditing({ ...editing, phone: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">PIN acceso (4 díg.)</label>
                <input
                  type="text"
                  maxLength={4}
                  value={editing.pin || ''}
                  onChange={(e) => setEditing({ ...editing, pin: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 font-mono text-sm"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="rounded-xl bg-[#E55A3C] px-5 py-2 text-xs font-bold text-white cursor-pointer"
              >
                Guardar
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export const ReportsModule: React.FC = () => {
  const { state, resetDemoData } = usePOS();

  const summary = useMemo(() => {
    const out = {
      efectivo: 0,
      tarjeta: 0,
      transferencia: 0,
      tips: 0,
      subtotal: 0,
      iva: 0,
      total: 0,
    };
    state.transactions.forEach((tx) => {
      out.subtotal += tx.subtotal;
      out.iva += tx.iva;
      out.tips += tx.tip;
      out.total += tx.total;
      if (tx.paymentMethod === 'mixto' && tx.mixedBreakdown) {
        out.efectivo += tx.mixedBreakdown.efectivo;
        out.tarjeta += tx.mixedBreakdown.tarjeta;
        out.transferencia += tx.mixedBreakdown.transferencia;
      } else if (tx.paymentMethod !== 'mixto') {
        out[tx.paymentMethod] += tx.total;
      }
    });
    return out;
  }, [state.transactions]);

  const expensesTotal = state.expenses.reduce((a, e) => a + e.amount, 0);
  const netProfit = summary.total - expensesTotal;

  const topItems = useMemo(() => {
    const map = new Map<string, { name: string; qty: number; total: number }>();
    state.transactions.forEach((tx) => {
      tx.itemsSummary.forEach((it) => {
        const prev = map.get(it.name) || { name: it.name, qty: 0, total: 0 };
        prev.qty += it.qty;
        prev.total += it.qty * it.price;
        map.set(it.name, prev);
      });
    });
    return Array.from(map.values()).sort((a, b) => b.qty - a.qty);
  }, [state.transactions]);

  return (
    <div className="w-full space-y-5 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[#1D2630]">
            Reportes Diarios & Corte General
          </h1>
          <p className="mt-0.5 text-xs text-slate-500">
            Resumen consolidado de {state.transactions.length} tickets cobrados hoy
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={resetDemoData}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Restaurar demo</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#1D3A40] px-4 text-xs font-bold text-white hover:bg-[#142B30] cursor-pointer"
          >
            <Printer className="h-4 w-4" />
            <span>Imprimir Reporte</span>
          </button>
        </div>
      </div>

      <div className="printable-area space-y-5">
        {/* Payment Method Breakdown */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
              <Banknote className="h-4 w-4 text-[#12B76A]" />
              <span>Efectivo</span>
            </div>
            <div className="mt-2 font-mono text-2xl font-extrabold text-[#1D2630] tabular-nums">
              {formatMXN(summary.efectivo)}
            </div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
              <CreditCard className="h-4 w-4 text-[#2563EB]" />
              <span>Tarjeta</span>
            </div>
            <div className="mt-2 font-mono text-2xl font-extrabold text-[#1D2630] tabular-nums">
              {formatMXN(summary.tarjeta)}
            </div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
              <Smartphone className="h-4 w-4 text-[#8B44D6]" />
              <span>Transferencia</span>
            </div>
            <div className="mt-2 font-mono text-2xl font-extrabold text-[#1D2630] tabular-nums">
              {formatMXN(summary.transferencia)}
            </div>
          </div>
          <div className="rounded-2xl bg-[#1D3A40] p-5 text-white">
            <div className="text-xs font-semibold text-teal-100/80">Venta Neta (sin gastos)</div>
            <div className="mt-2 font-mono text-2xl font-extrabold tabular-nums">
              {formatMXN(netProfit)}
            </div>
            <div className="mt-1 text-[11px] text-teal-100/75 tabular-nums">
              Propinas: {formatMXN(summary.tips)} · Gastos: -{formatMXN(expensesTotal)}
            </div>
          </div>
        </div>

        {/* Platillos más vendidos + Detalle de transacciones */}
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 xl:col-span-5">
            <h2 className="mb-3 font-display text-base font-bold text-[#1D2630]">
              Platillos Más Vendidos (Hoy)
            </h2>
            <div className="divide-y divide-slate-100">
              {topItems.map((it) => (
                <div key={it.name} className="flex items-center justify-between py-2.5 text-xs">
                  <div>
                    <div className="font-bold text-[#1D2630]">{it.name}</div>
                    <div className="text-slate-500">{it.qty} vendidos</div>
                  </div>
                  <span className="font-mono font-bold text-[#1D3A40] tabular-nums">
                    {formatMXN(it.total)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 xl:col-span-7 overflow-x-auto">
            <h2 className="mb-3 font-display text-base font-bold text-[#1D2630]">
              Historial de Cobros
            </h2>
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-[11px] font-bold text-slate-400">
                  <th className="py-2 pr-3">Folio</th>
                  <th className="py-2 pr-3">Cuenta</th>
                  <th className="py-2 pr-3">Método</th>
                  <th className="py-2 pr-3 text-right">Propina</th>
                  <th className="py-2 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {state.transactions.map((tx) => (
                  <tr key={tx.id}>
                    <td className="py-2.5 pr-3 font-mono font-semibold text-slate-500">
                      {tx.folio}
                    </td>
                    <td className="py-2.5 pr-3 font-bold text-[#1D2630]">{tx.label}</td>
                    <td className="py-2.5 pr-3 capitalize text-slate-600">{tx.paymentMethod}</td>
                    <td className="py-2.5 pr-3 text-right font-mono text-[#12B76A] tabular-nums">
                      {formatMXN(tx.tip)}
                    </td>
                    <td className="py-2.5 text-right font-mono font-bold text-[#1D2630] tabular-nums">
                      {formatMXN(tx.total)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
