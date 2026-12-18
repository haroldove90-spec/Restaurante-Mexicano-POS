import React, { useMemo } from 'react';
import {
  TrendingUp,
  Plus,
  ShoppingCart,
  Flame,
  Vault,
  AlertTriangle,
  ArrowRight,
  Clock,
} from 'lucide-react';
import { AppModule, UserRole } from '../types/pos';
import { formatMXN, formatTimeAgo } from '../data/seedData';
import { usePOS } from '../context/POSContext';

interface DashboardModuleProps {
  role: UserRole;
  onSelectModule: (mod: AppModule) => void;
  onOpenTableInPOS: (tableId: string) => void;
}

const HOURLY_TODAY = [
  { hour: '08:00', val: 1200 },
  { hour: '10:00', val: 2150 },
  { hour: '12:00', val: 2450 },
  { hour: '14:00', val: 4820 },
  { hour: '16:00', val: 3420 },
  { hour: '18:00', val: 1850 },
  { hour: '20:00', val: 2310 },
  { hour: '22:00', val: 1120 },
];
const HOURLY_YESTERDAY = [
  { hour: '08:00', val: 1100 },
  { hour: '10:00', val: 1800 },
  { hour: '12:00', val: 1680 },
  { hour: '14:00', val: 3820 },
  { hour: '16:00', val: 3550 },
  { hour: '18:00', val: 2490 },
  { hour: '20:00', val: 2890 },
  { hour: '22:00', val: 1450 },
];

const BAR_COLORS = ['#E55A3C', '#12B76A', '#E11D48', '#F2B01E', '#8B44D6'];

function buildSmoothPath(points: Array<{ x: number; y: number }>): string {
  if (points.length === 0) return '';
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const midX = (p0.x + p1.x) / 2;
    d += ` C ${midX} ${p0.y}, ${midX} ${p1.y}, ${p1.x} ${p1.y}`;
  }
  return d;
}

export const DashboardModule: React.FC<DashboardModuleProps> = ({
  role,
  onSelectModule,
  onOpenTableInPOS,
}) => {
  const { state } = usePOS();

  const todaySales = useMemo(
    () => state.transactions.reduce((acc, t) => acc + t.total, 0) + 21948.64,
    [state.transactions]
  );
  const completedCount = state.transactions.length + 179;
  const activeOrdersCount = state.orders.filter((o) => o.status !== 'pagada').length;
  const occupiedTables = state.tables.filter((t) => t.status !== 'libre' && t.status !== 'limpieza').length;
  const occupancyPct = Math.round((occupiedTables / Math.max(1, state.tables.length)) * 100);
  const lowStockItems = state.inventory.filter((i) => i.stock <= i.minStock);

  const cashSales = state.transactions
    .filter((t) => t.paymentMethod === 'efectivo')
    .reduce((a, t) => a + t.total, 0);
  const totalExpenses = state.expenses.reduce((a, e) => a + e.amount, 0);
  const expectedCash = state.shift.initialFloat + cashSales - totalExpenses;

  const topDishes = useMemo(() => {
    const map = new Map<string, { name: string; count: number; revenue: number }>();
    // Baseline daily realistic metrics + live transactions
    const seedTop = [
      { name: 'Tacos al Pastor (Orden x3)', count: 142, revenue: 10650 },
      { name: 'Enchiladas Verdes (3 pzas)', count: 68, revenue: 7480 },
      { name: 'Pozole Rojo Grande', count: 45, revenue: 5625 },
      { name: 'Aguas Frescas (1L)', count: 112, revenue: 4256 },
      { name: 'Flautas de Pollo (4 pzas)', count: 28, revenue: 2380 },
    ];
    seedTop.forEach((s) => map.set(s.name, { ...s }));
    state.transactions.forEach((tx) => {
      tx.itemsSummary.forEach((it) => {
        const cur = map.get(it.name);
        if (cur) {
          cur.count += it.qty;
          cur.revenue += it.qty * it.price;
        }
      });
    });
    return Array.from(map.values()).sort((a, b) => b.revenue - a.revenue).slice(0, 5);
  }, [state.transactions]);

  // SVG Chart dimensions
  const w = 640;
  const h = 210;
  const padX = 28;
  const padY = 20;
  const maxVal = 5200;
  const todayPts = HOURLY_TODAY.map((p, i) => ({
    x: padX + (i * (w - padX * 2)) / (HOURLY_TODAY.length - 1),
    y: h - padY - (p.val / maxVal) * (h - padY * 2),
  }));
  const yestPts = HOURLY_YESTERDAY.map((p, i) => ({
    x: padX + (i * (w - padX * 2)) / (HOURLY_YESTERDAY.length - 1),
    y: h - padY - (p.val / maxVal) * (h - padY * 2),
  }));
  const todayPath = buildSmoothPath(todayPts);
  const yestPath = buildSmoothPath(yestPts);
  const areaPath = `${todayPath} L ${todayPts[todayPts.length - 1].x} ${h - padY} L ${todayPts[0].x} ${h - padY} Z`;

  return (
    <div className="w-full space-y-5 p-4 sm:p-6">
      {/* Page Title & Action Row matching Image 2 */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-[#1D2630]">
            {role === 'admin'
              ? 'Dashboard de Operación - Hoy'
              : role === 'mesero'
                ? 'Mi Dashboard — Mesero'
                : role === 'cocina'
                  ? 'Resumen de Cocina y Barra'
                  : 'Panel de Caja y Mostrador'}
          </h1>
          <p className="mt-0.5 text-xs text-slate-500">
            Matriz Centro · Turno {state.shift.shiftName} · {state.shift.isOpen ? 'Caja abierta' : 'Caja cerrada'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {role !== 'cocina' && (
            <button
              type="button"
              onClick={() => onSelectModule('pos')}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#E55A3C] px-4 text-xs font-bold text-white shadow-xs hover:bg-[#CF492D] transition cursor-pointer whitespace-nowrap"
            >
              <Plus className="h-4 w-4" />
              <span>Nueva Orden / POS</span>
            </button>
          )}
          {role === 'cocina' && (
            <button
              type="button"
              onClick={() => onSelectModule('cocina')}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#E55A3C] px-4 text-xs font-bold text-white hover:bg-[#CF492D] transition cursor-pointer whitespace-nowrap"
            >
              <Flame className="h-4 w-4" />
              <span>Abrir Monitor KDS</span>
            </button>
          )}
          {role === 'cajero' && (
            <button
              type="button"
              onClick={() => onSelectModule('caja')}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#1D3A40] px-4 text-xs font-bold text-white hover:bg-[#142B30] transition cursor-pointer whitespace-nowrap"
            >
              <Vault className="h-4 w-4" />
              <span>Corte de Caja</span>
            </button>
          )}
        </div>
      </div>

      {/* Low Stock Alert Banner (Admin) */}
      {role === 'admin' && lowStockItems.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="h-5 w-5 shrink-0 text-amber-600" />
            <span>
              <strong>{lowStockItems.length} insumos con stock bajo:</strong>{' '}
              {lowStockItems.map((i) => i.name).join(', ')}.
            </span>
          </div>
          <button
            type="button"
            onClick={() => onSelectModule('inventario')}
            className="inline-flex items-center gap-1 text-xs font-bold text-amber-900 underline cursor-pointer"
          >
            <span>Revisar inventario</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* 4 KPI Cards Row matching Image 2 */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="text-xs font-semibold text-slate-500">
            {role === 'cajero' ? 'Efectivo Esperado en Caja' : 'Ventas del Día'}
          </div>
          <div className="mt-2 flex items-end justify-between gap-2">
            <div>
              <div className="font-display text-2xl font-extrabold text-[#1D2630] tabular-nums">
                {formatMXN(role === 'cajero' ? expectedCash : todaySales)}
              </div>
              <div className="mt-1 text-xs font-semibold text-[#12B76A]">
                {role === 'cajero'
                  ? `Fondo inicial ${formatMXN(state.shift.initialFloat)}`
                  : '+12.4% vs ayer'}
              </div>
            </div>
            <svg width="64" height="32" viewBox="0 0 64 32" className="shrink-0">
              <path
                d="M2 26 C14 24, 18 14, 28 18 C38 22, 46 8, 60 6"
                fill="none"
                stroke="#12B76A"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <circle cx="60" cy="6" r="3" fill="#12B76A" />
            </svg>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-500">Órdenes Completadas</span>
            <span className="text-[11px] font-bold text-[#0F8B4F]">
              {activeOrdersCount} activas ahora
            </span>
          </div>
          <div className="mt-2 flex items-end justify-between gap-2">
            <div>
              <div className="font-display text-2xl font-extrabold text-[#1D2630] tabular-nums">
                {completedCount} órdenes
              </div>
              <div className="mt-1 text-xs text-slate-500 tabular-nums">
                Promedio: {formatMXN(todaySales / Math.max(1, completedCount))}
              </div>
            </div>
            <svg width="64" height="32" viewBox="0 0 64 32" className="shrink-0">
              <path
                d="M2 24 Q14 8 24 20 T46 12 T62 14"
                fill="none"
                stroke="#12B76A"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="text-xs font-semibold text-slate-500">Platillo Más Vendido</div>
          <div className="mt-2 font-display text-xl font-extrabold text-[#1D2630] truncate">
            Tacos al Pastor
          </div>
          <div className="mt-1 text-xs text-slate-500">
            {topDishes[0]?.count || 142} órdenes · 2do: Enchiladas Verdes
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-500">Ocupación de Mesas</span>
            <span className="text-[11px] font-bold text-amber-700">Hora pico</span>
          </div>
          <div className="mt-2 font-display text-2xl font-extrabold text-[#1D2630] tabular-nums">
            {occupancyPct}%
          </div>
          <div className="mt-1 text-xs text-slate-500 tabular-nums">
            {occupiedTables} de {state.tables.length} mesas ocupadas
          </div>
        </div>
      </div>

      {/* Main Analytics Row matching Image 2 */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Smooth SVG Area Chart: Ventas por Hora vs Ayer */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs xl:col-span-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4.5 w-4.5 text-[#E55A3C]" />
              <h2 className="font-display text-base font-bold text-[#1D2630]">
                Ventas por Hora vs Ayer
              </h2>
            </div>
            <div className="flex items-center gap-4 text-[11px] font-medium text-slate-500">
              <span className="flex items-center gap-1.5">
                <span className="h-0.5 w-4 bg-[#E55A3C] inline-block" />
                Hoy
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-0.5 w-4 border-t border-dashed border-slate-400 inline-block" />
                Ayer
              </span>
            </div>
          </div>

          <div className="w-full overflow-x-auto">
            <svg viewBox={`0 0 ${w} ${h}`} className="w-full min-w-[380px] h-auto">
              <defs>
                <linearGradient id="comalArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#E55A3C" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#E55A3C" stopOpacity="0.02" />
                </linearGradient>
              </defs>
              {/* Grid lines */}
              {[0.25, 0.5, 0.75, 1].map((g) => (
                <line
                  key={g}
                  x1={padX}
                  x2={w - padX}
                  y1={padY + g * (h - padY * 2)}
                  y2={padY + g * (h - padY * 2)}
                  stroke="#E2E8F0"
                  strokeWidth="1"
                />
              ))}
              {/* Area fill */}
              <path d={areaPath} fill="url(#comalArea)" />
              {/* Yesterday dashed line */}
              <path
                d={yestPath}
                fill="none"
                stroke="#94A3B8"
                strokeWidth="2"
                strokeDasharray="5 5"
              />
              {/* Today smooth curve */}
              <path
                d={todayPath}
                fill="none"
                stroke="#E55A3C"
                strokeWidth="3"
                strokeLinecap="round"
              />
              {/* Points & Labels */}
              {todayPts.map((pt, i) => (
                <g key={i}>
                  <circle cx={pt.x} cy={pt.y} r="4.5" fill="#E55A3C" stroke="#FFFFFF" strokeWidth="2" />
                  <text
                    x={pt.x}
                    y={h - 4}
                    textAnchor="middle"
                    className="fill-slate-400 text-[10px] font-medium"
                  >
                    {HOURLY_TODAY[i].hour}
                  </text>
                </g>
              ))}
            </svg>
          </div>

          <div className="mt-3 rounded-xl bg-[#F8FAFC] px-3.5 py-2 text-xs font-medium text-slate-600 flex items-center gap-2">
            <Clock className="h-3.5 w-3.5 text-[#E55A3C]" />
            <span>
              Pico de ventas: <strong className="text-[#1D2630]">14:30 h ({formatMXN(4820)})</strong>
            </span>
          </div>
        </div>

        {/* Top Platillos Progress Bars matching Image 2 */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs xl:col-span-5">
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2 className="font-display text-base font-bold text-[#1D2630]">
              Top Platillos - Hoy
            </h2>
            <button
              type="button"
              onClick={() => onSelectModule(role === 'admin' ? 'reportes' : 'menu')}
              className="text-xs font-semibold text-[#E55A3C] hover:underline cursor-pointer"
            >
              Ver más
            </button>
          </div>
          <div className="space-y-4">
            {topDishes.map((dish, idx) => {
              const pct = Math.min(100, Math.round((dish.revenue / Math.max(1, topDishes[0].revenue)) * 90));
              return (
                <div key={dish.name}>
                  <div className="mb-1.5 flex items-baseline justify-between gap-2 text-xs">
                    <span className="font-semibold text-[#1D2630] truncate">
                      {idx + 1}. {dish.name}
                    </span>
                    <span className="font-mono text-slate-500 tabular-nums shrink-0">
                      {dish.count} órd · {formatMXN(dish.revenue)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: BAR_COLORS[idx % BAR_COLORS.length],
                        }}
                      />
                    </div>
                    <span className="w-8 text-right font-mono text-[11px] font-bold text-slate-500 tabular-nums">
                      {pct}%
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Row: Estatus de Mesas en Tiempo Real + Últimas Transacciones */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs xl:col-span-6">
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2 className="font-display text-base font-bold text-[#1D2630]">
              Estatus de Mesas en Tiempo Real
            </h2>
            <button
              type="button"
              onClick={() => onSelectModule('mesas')}
              className="text-xs font-semibold text-[#1D3A40] hover:underline cursor-pointer"
            >
              Ver mapa completo
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4">
            {state.tables.slice(0, 8).map((t) => {
              const styleMap = {
                libre: 'bg-[#EBFBF2] border-[#12B76A]/30 text-[#0F8B4F]',
                ocupada: 'bg-[#FFF2EE] border-[#E55A3C]/30 text-[#C24124]',
                por_cobrar: 'bg-[#EEF4FF] border-[#2563EB]/30 text-[#1D4ED8]',
                lista: 'bg-[#E5F7F5] border-[#1BB2A4]/40 text-[#0E7D73]',
                limpieza: 'bg-slate-100 border-slate-200 text-slate-600',
              };
              const labelMap = {
                libre: 'Libre',
                ocupada: 'Ocupada',
                por_cobrar: 'Por cobrar',
                lista: 'Lista',
                limpieza: 'Limpieza',
              };
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    onOpenTableInPOS(t.id);
                    onSelectModule(role === 'cocina' ? 'cocina' : 'pos');
                  }}
                  className={`rounded-xl border p-3 text-left transition hover:shadow-sm cursor-pointer ${styleMap[t.status]}`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-display text-sm font-bold text-[#1D2630]">
                      Mesa {t.number}
                    </span>
                    {t.openedAt && (
                      <span className="font-mono text-[10px] opacity-80 tabular-nums">
                        {formatTimeAgo(t.openedAt)}
                      </span>
                    )}
                  </div>
                  <div className="mt-0.5 text-[11px] font-semibold">
                    {labelMap[t.status]}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs xl:col-span-6">
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2 className="font-display text-base font-bold text-[#1D2630]">
              Últimas Transacciones / Caja
            </h2>
            {role !== 'mesero' && role !== 'cocina' && (
              <button
                type="button"
                onClick={() => onSelectModule('cobro')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#12B76A] hover:underline cursor-pointer"
              >
                <ShoppingCart className="h-3.5 w-3.5" />
                <span>Cobrar cuentas</span>
              </button>
            )}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-semibold text-slate-400">
                  <th className="py-2 pr-3">Hora</th>
                  <th className="py-2 pr-3">Mesa / Folio</th>
                  <th className="py-2 pr-3 text-right">Total</th>
                  <th className="py-2 pr-3">Método</th>
                  <th className="py-2 text-right">Estatus</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {state.transactions.slice(0, 5).map((tx) => (
                  <tr key={tx.id} className="hover:bg-slate-50">
                    <td className="py-2.5 pr-3 font-mono text-slate-500 tabular-nums">
                      {new Date(tx.paidAt).toLocaleTimeString('es-MX', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                    <td className="py-2.5 pr-3 font-semibold text-[#1D2630]">
                      {tx.label}
                    </td>
                    <td className="py-2.5 pr-3 text-right font-mono font-bold text-[#1D2630] tabular-nums">
                      {formatMXN(tx.total)}
                    </td>
                    <td className="py-2.5 pr-3 capitalize text-slate-600">
                      {tx.paymentMethod}
                    </td>
                    <td className="py-2.5 text-right font-semibold text-[#0F8B4F]">
                      Completado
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
