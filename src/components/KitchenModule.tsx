import React, { useMemo, useState } from 'react';
import { Flame, Wine, Clock, CheckCircle2, ChefHat } from 'lucide-react';
import { usePOS } from '../context/POSContext';
import { formatTimeAgo } from '../data/seedData';

export const KitchenModule: React.FC = () => {
  const { state, updateOrderItemStatus, markTicketStatus } = usePOS();
  const [stationFilter, setStationFilter] = useState<'all' | 'cocina' | 'barra'>('all');
  const [statusFilter, setStatusFilter] = useState<'active' | 'listo'>('active');

  const tickets = useMemo(() => {
    return state.orders
      .filter((o) => o.status !== 'pagada' && o.items.length > 0)
      .map((order) => {
        const stationItems = order.items.filter(
          (it) => stationFilter === 'all' || it.station === stationFilter
        );
        return { order, stationItems };
      })
      .filter(({ stationItems }) => {
        if (stationItems.length === 0) return false;
        if (statusFilter === 'active') {
          return stationItems.some((it) => it.status === 'pendiente' || it.status === 'preparando');
        }
        return stationItems.every((it) => it.status === 'listo' || it.status === 'entregado');
      })
      .sort((a, b) => a.order.createdAt - b.order.createdAt); // FIFO order
  }, [state.orders, stationFilter, statusFilter]);

  return (
    <div className="w-full space-y-5 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[#1D2630]">
            Monitor de Comandas (Cocina / Barra)
          </h1>
          <p className="mt-0.5 text-xs text-slate-500">
            Ordenado por llegada (FIFO) · {tickets.length} comandas visibles
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1">
            {(
              [
                { id: 'all', label: 'Todas', icon: ChefHat },
                { id: 'cocina', label: 'Cocina', icon: Flame },
                { id: 'barra', label: 'Barra', icon: Wine },
              ] as const
            ).map((s) => {
              const Icon = s.icon;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setStationFilter(s.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                    stationFilter === s.id
                      ? 'bg-[#1D3A40] text-white'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{s.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1">
            <button
              type="button"
              onClick={() => setStatusFilter('active')}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                statusFilter === 'active'
                  ? 'bg-[#E55A3C] text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              Pendientes
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter('listo')}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                statusFilter === 'listo'
                  ? 'bg-[#12B76A] text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              Listas
            </button>
          </div>
        </div>
      </div>

      {tickets.length === 0 ? (
        <div className="flex min-h-[280px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
          <CheckCircle2 className="mb-3 h-10 w-10 text-[#12B76A]" />
          <h2 className="font-display text-lg font-bold text-[#1D2630]">
            {statusFilter === 'active'
              ? '¡Todo al día! No hay comandas pendientes'
              : 'Aún no hay comandas marcadas como listas'}
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Los nuevos pedidos enviados desde el POS aparecerán aquí automáticamente.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {tickets.map(({ order, stationItems }) => {
            const elapsedMin = Math.floor((Date.now() - order.createdAt) / 60000);
            const urgent = elapsedMin >= 15 && statusFilter === 'active';
            const headerColor = urgent
              ? 'bg-[#C62828]'
              : statusFilter === 'listo'
                ? 'bg-[#12B76A]'
                : 'bg-[#1D3A40]';

            return (
              <article
                key={order.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
              >
                <div className={`flex items-center justify-between px-4 py-3 text-white ${headerColor}`}>
                  <div>
                    <div className="font-display text-lg font-extrabold leading-tight">
                      {order.tableNumber
                        ? `Mesa ${order.tableNumber}`
                        : `Para Llevar`}
                    </div>
                    <div className="text-[11px] text-white/80">
                      {order.folio} · {order.customerName || order.waiterName}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 rounded-lg bg-black/20 px-2.5 py-1 font-mono text-xs font-bold tabular-nums">
                    <Clock className="h-3.5 w-3.5" />
                    <span>{formatTimeAgo(order.createdAt)}</span>
                  </div>
                </div>

                <div className="flex-1 divide-y divide-slate-100 p-3">
                  {stationItems.map((item) => {
                    const isReady = item.status === 'listo' || item.status === 'entregado';
                    const isPrep = item.status === 'preparando';
                    return (
                      <div key={item.lineId} className="py-2.5">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div
                              className={`text-sm font-bold leading-snug ${
                                isReady ? 'text-slate-400 line-through' : 'text-[#1D2630]'
                              }`}
                            >
                              <span className="mr-1.5 inline-flex h-6 min-w-[24px] items-center justify-center rounded-md bg-slate-100 px-1 font-mono text-xs text-[#1D3A40]">
                                {item.qty}
                              </span>
                              {item.name}
                            </div>
                            <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px]">
                              <span className="font-semibold text-slate-400 uppercase">
                                {item.station === 'barra' ? 'Barra' : 'Cocina'}
                              </span>
                              {isPrep && (
                                <span className="font-bold text-amber-600">
                                  En preparación
                                </span>
                              )}
                              {isReady && (
                                <span className="font-bold text-[#12B76A]">Listo</span>
                              )}
                            </div>
                            {item.notes && (
                              <div className="mt-1.5 rounded-lg bg-amber-50 border border-amber-200 px-2.5 py-1 text-xs font-semibold text-amber-900">
                                ★ {item.notes}
                              </div>
                            )}
                          </div>
                        </div>
                        {!isReady && (
                          <div className="mt-2 flex gap-1.5">
                            {!isPrep && (
                              <button
                                type="button"
                                onClick={() =>
                                  updateOrderItemStatus(order.id, item.lineId, 'preparando')
                                }
                                className="flex-1 rounded-lg bg-[#F2B01E]/20 py-1.5 text-[11px] font-bold text-[#9A6700] hover:bg-[#F2B01E]/35 cursor-pointer"
                              >
                                Preparando
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() =>
                                updateOrderItemStatus(order.id, item.lineId, 'listo')
                              }
                              className="flex-1 rounded-lg bg-[#12B76A]/15 py-1.5 text-[11px] font-bold text-[#0F8B4F] hover:bg-[#12B76A]/30 cursor-pointer"
                            >
                              Listo
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {statusFilter === 'active' && (
                  <div className="grid grid-cols-2 gap-2 border-t border-slate-100 bg-[#F8FAFC] p-3">
                    <button
                      type="button"
                      onClick={() => markTicketStatus(order.id, stationFilter, 'preparando')}
                      className="h-10 rounded-xl bg-[#F2B01E] text-xs font-bold text-[#1D2630] hover:bg-[#DDA012] transition cursor-pointer"
                    >
                      En preparación
                    </button>
                    <button
                      type="button"
                      onClick={() => markTicketStatus(order.id, stationFilter, 'listo')}
                      className="h-10 rounded-xl bg-[#12B76A] text-xs font-bold text-white hover:bg-[#0F9F5B] transition cursor-pointer"
                    >
                      Todo Listo
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
