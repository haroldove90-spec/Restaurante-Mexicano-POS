import React, { useMemo, useState } from 'react';
import {
  Plus,
  Flame,
  Receipt,
  CheckCircle2,
  Sparkles,
  Users,
  CreditCard,
  X,
  RotateCcw,
} from 'lucide-react';
import { AppModule, Order, RestaurantTable, UserRole } from '../types/pos';
import { formatMXN, formatTimeAgo, ROLE_META } from '../data/seedData';
import { usePOS } from '../context/POSContext';
import { CheckoutModal } from './CheckoutModal';

interface TablesModuleProps {
  role: UserRole;
  onSelectModule: (mod: AppModule) => void;
  onOpenTableInPOS: (tableId: string) => void;
}

export const TablesModule: React.FC<TablesModuleProps> = ({
  role,
  onSelectModule,
  onOpenTableInPOS,
}) => {
  const {
    state,
    openOrGetTableOrder,
    requestBillForTable,
    markTableClean,
    deliverOrderReadyItems,
    resetDemoData,
  } = usePOS();
  const [selectedTableId, setSelectedTableId] = useState<string>(
    () => state.tables[0]?.id || 't-1'
  );
  const [zoneFilter, setZoneFilter] = useState<'all' | 'Salón' | 'Terraza' | 'Barra'>('all');
  const [mobileDetailOpen, setMobileDetailOpen] = useState(false);
  const [checkoutOrder, setCheckoutOrder] = useState<Order | null>(null);

  const filteredTables = useMemo(() => {
    const list = state.tables.filter((t) => zoneFilter === 'all' || t.zone === zoneFilter);
    return [...list].sort((a, b) => a.number - b.number);
  }, [state.tables, zoneFilter]);

  const selectedTable: RestaurantTable | undefined =
    state.tables.find((t) => t.id === selectedTableId) || state.tables[0];

  const selectedOrder = selectedTable?.currentOrderId
    ? state.orders.find((o) => o.id === selectedTable.currentOrderId && o.status !== 'pagada')
    : undefined;

  const readyCount = state.tables.filter((t) => t.status === 'lista').length;
  const freeCount = state.tables.filter((t) => t.status === 'libre').length;
  const occupiedCount = state.tables.filter((t) => t.status === 'ocupada').length;
  const billCount = state.tables.filter((t) => t.status === 'por_cobrar').length;

  const handleSelectTable = (tableId: string) => {
    setSelectedTableId(tableId);
    // On mobile/tablet open the comanda detail drawer smoothly
    if (window.innerWidth < 1024) {
      setMobileDetailOpen(true);
    }
  };

  const handleOpenOrEditInPOS = (targetTable?: RestaurantTable) => {
    const tbl = targetTable || selectedTable;
    if (!tbl) return;
    if (tbl.status === 'limpieza') {
      markTableClean(tbl.id);
    }
    openOrGetTableOrder(tbl.id, tbl.capacity, ROLE_META[role].defaultUser);
    onOpenTableInPOS(tbl.id);
    setMobileDetailOpen(false);
    onSelectModule('pos');
  };

  const renderComandaContent = (isDrawer = false) => {
    if (!selectedTable) return null;
    return (
      <div className="flex h-full flex-col bg-white">
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 p-4">
          <div className="min-w-0">
            <h2 className="font-display text-base font-extrabold text-[#1D2630]">
              Mesa {selectedTable.number} · {selectedOrder?.guests || selectedTable.capacity} Personas
            </h2>
            <div className="mt-0.5 text-xs text-slate-500">
              {selectedOrder
                ? `Folio ${selectedOrder.folio} · Mesero ${selectedOrder.waiterName}`
                : `${selectedTable.zone} · Capacidad ${selectedTable.capacity} personas`}
            </div>
          </div>
          {isDrawer && (
            <button
              type="button"
              onClick={() => setMobileDetailOpen(false)}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
              aria-label="Cerrar detalle"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {selectedTable.status === 'limpieza' ? (
            <div className="flex flex-col items-center justify-center rounded-2xl bg-slate-50 p-6 text-center">
              <Sparkles className="mb-2 h-8 w-8 text-slate-400" />
              <p className="text-sm font-semibold text-slate-700">
                Mesa pendiente de limpieza
              </p>
              <div className="mt-4 flex flex-col gap-2 w-full">
                <button
                  type="button"
                  onClick={() => markTableClean(selectedTable.id)}
                  className="w-full rounded-xl bg-[#12B76A] px-5 py-2.5 text-xs font-bold text-white cursor-pointer"
                >
                  Marcar como Disponible
                </button>
                <button
                  type="button"
                  onClick={() => handleOpenOrEditInPOS(selectedTable)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-xs font-bold text-[#1D3A40] cursor-pointer"
                >
                  Limpiar y Levantar Orden
                </button>
              </div>
            </div>
          ) : !selectedOrder || selectedOrder.items.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-[#F8FAFC] p-6 text-center">
              <Users className="mb-2 h-8 w-8 text-[#12B76A]" />
              <p className="text-sm font-bold text-[#1D2630]">
                Mesa {selectedTable.number} disponible
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Zona {selectedTable.zone} · Hasta {selectedTable.capacity} comensales
              </p>
              <button
                type="button"
                onClick={() => handleOpenOrEditInPOS(selectedTable)}
                className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#E55A3C] px-5 py-3 text-xs font-bold text-white hover:bg-[#CF492D] active:scale-[0.98] transition cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>Abrir Mesa y Levantar Orden</span>
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {selectedOrder.items.map((it) => (
                <div key={it.lineId} className="flex items-start justify-between gap-2 py-2.5">
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[#1D2630]">
                      {it.qty} × {it.name}
                    </div>
                    {it.notes && (
                      <div className="text-[11px] text-amber-700">{it.notes}</div>
                    )}
                    <div className="mt-0.5 text-[11px] font-semibold">
                      {it.status === 'listo' ? (
                        <span className="text-[#0E7D73]">Listo para llevar</span>
                      ) : it.status === 'preparando' ? (
                        <span className="text-amber-600">En preparación</span>
                      ) : it.status === 'entregado' ? (
                        <span className="text-slate-400">Entregado</span>
                      ) : (
                        <span className="text-slate-500">En cocina</span>
                      )}
                    </div>
                  </div>
                  <span className="shrink-0 font-mono text-sm font-bold text-[#1D2630] tabular-nums">
                    {formatMXN(it.qty * it.price)}
                  </span>
                </div>
              ))}
              <button
                type="button"
                onClick={() => handleOpenOrEditInPOS(selectedTable)}
                className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white py-2.5 text-xs font-bold text-[#1D3A40] hover:bg-slate-50 cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>Agregar Platillo / Bebida</span>
              </button>
            </div>
          )}
        </div>

        {selectedOrder && selectedOrder.items.length > 0 && (
          <div className="space-y-2.5 border-t border-slate-200 bg-white p-4 pb-safe">
            <div className="space-y-1 text-xs">
              <div className="flex justify-between text-slate-500">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums">{formatMXN(selectedOrder.subtotal)}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>IVA (16%)</span>
                <span className="font-mono tabular-nums">{formatMXN(selectedOrder.iva)}</span>
              </div>
              <div className="flex justify-between pt-1 text-base font-extrabold text-[#1D2630]">
                <span>Total</span>
                <span className="font-mono tabular-nums">{formatMXN(selectedOrder.total)}</span>
              </div>
            </div>

            {selectedOrder.items.some((i) => i.status === 'listo') && (
              <button
                type="button"
                onClick={() => deliverOrderReadyItems(selectedOrder.id)}
                className="flex h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-[#0E9F8E] text-xs font-bold text-white hover:bg-[#0B8576] cursor-pointer"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>Marcar platillos listos como Entregados</span>
              </button>
            )}

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleOpenOrEditInPOS(selectedTable)}
                className="flex h-10 items-center justify-center gap-1.5 rounded-xl bg-[#E55A3C] text-xs font-bold text-white hover:bg-[#CF492D] cursor-pointer"
              >
                <Flame className="h-3.5 w-3.5" />
                <span>Editar / Enviar</span>
              </button>
              {selectedTable.status !== 'por_cobrar' ? (
                <button
                  type="button"
                  onClick={() => requestBillForTable(selectedTable.id)}
                  className="flex h-10 items-center justify-center gap-1.5 rounded-xl bg-[#1BB2A4] text-xs font-bold text-white hover:bg-[#16968A] cursor-pointer"
                >
                  <Receipt className="h-3.5 w-3.5" />
                  <span>Solicitar Cuenta</span>
                </button>
              ) : role !== 'mesero' ? (
                <button
                  type="button"
                  onClick={() => setCheckoutOrder(selectedOrder)}
                  className="flex h-10 items-center justify-center gap-1.5 rounded-xl bg-[#12B76A] text-xs font-bold text-white hover:bg-[#0F9F5B] cursor-pointer"
                >
                  <CreditCard className="h-3.5 w-3.5" />
                  <span>Cobrar Ahora</span>
                </button>
              ) : (
                <div className="flex h-10 items-center justify-center rounded-xl bg-[#EEF4FF] text-xs font-bold text-[#1D4ED8]">
                  En espera de Caja
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="flex min-h-[calc(100vh-3.5rem)] w-full flex-col lg:h-[calc(100vh-4rem)] lg:flex-row lg:overflow-hidden">
      {/* LEFT: Tables Map Grid (Always visible, never collapsed) */}
      <section className="min-w-0 flex-1 bg-[#F4F6F8] p-4 pb-8 sm:p-6 lg:min-h-0 lg:overflow-y-auto">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-xl font-extrabold text-[#1D2630] sm:text-2xl">
              Mapa de Mesas ({ROLE_META[role].defaultUser})
            </h1>
            <div className="mt-1 flex flex-wrap items-center gap-2.5 text-xs text-slate-600">
              <span className="font-semibold text-[#0F8B4F]">{freeCount} libres</span>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-[#C24124]">{occupiedCount} ocupadas</span>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-[#1D4ED8]">{billCount} por cobrar</span>
              {readyCount > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-bold text-[#0E7D73]">{readyCount} listas en cocina</span>
                </>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Zone segmented filter */}
            <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1">
              {(['all', 'Salón', 'Terraza', 'Barra'] as const).map((z) => (
                <button
                  key={z}
                  type="button"
                  onClick={() => setZoneFilter(z)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold transition cursor-pointer whitespace-nowrap ${
                    zoneFilter === z
                      ? 'bg-[#1D3A40] text-white'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {z === 'all' ? 'Todas' : z}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Grid of Sample Table Cards */}
        {filteredTables.length === 0 ? (
          <div className="flex min-h-[260px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
            <Users className="mb-3 h-10 w-10 text-slate-300" />
            <h2 className="font-display text-base font-bold text-[#1D2630]">
              No hay mesas en esta zona
            </h2>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={() => setZoneFilter('all')}
                className="rounded-xl bg-[#1D3A40] px-4 py-2 text-xs font-bold text-white cursor-pointer"
              >
                Ver todas las mesas
              </button>
              <button
                type="button"
                onClick={resetDemoData}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Restaurar mesas de muestra</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-4 sm:gap-4">
            {filteredTables.map((t) => {
              const ord = t.currentOrderId
                ? state.orders.find((o) => o.id === t.currentOrderId && o.status !== 'pagada')
                : undefined;
              const isSelected = selectedTable?.id === t.id;

              const cardBg =
                t.status === 'libre'
                  ? 'bg-[#EBFBF2] border-[#12B76A]/40'
                  : t.status === 'ocupada'
                    ? 'bg-[#FFF2EE] border-[#E55A3C]/40'
                    : t.status === 'por_cobrar'
                      ? 'bg-[#EEF4FF] border-[#2563EB]/40'
                      : t.status === 'lista'
                        ? 'bg-[#E5F7F5] border-[#1BB2A4]/50'
                        : 'bg-slate-100 border-slate-300';

              const badgeColor =
                t.status === 'libre'
                  ? 'bg-[#12B76A] text-white'
                  : t.status === 'ocupada'
                    ? 'bg-[#E55A3C] text-white'
                    : t.status === 'por_cobrar'
                      ? 'bg-[#2563EB] text-white'
                      : t.status === 'lista'
                        ? 'bg-[#0E9F8E] text-white'
                        : 'bg-slate-500 text-white';

              const statusText =
                t.status === 'libre'
                  ? 'Libre'
                  : t.status === 'ocupada'
                    ? `Ocupada ${formatTimeAgo(t.openedAt)}`
                    : t.status === 'por_cobrar'
                      ? 'Por cobrar'
                      : t.status === 'lista'
                        ? 'Lista en cocina'
                        : 'Limpieza';

              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => handleSelectTable(t.id)}
                  className={`flex min-h-[132px] flex-col justify-between rounded-2xl border-2 p-4 text-left transition-all duration-150 active:scale-[0.98] cursor-pointer ${cardBg} ${
                    isSelected
                      ? 'border-[#E55A3C] bg-white shadow-md ring-2 ring-[#E55A3C]/30'
                      : 'hover:shadow-sm'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-lg font-extrabold text-[#1D2630]">
                        Mesa {t.number}
                      </span>
                      <span className="text-[11px] font-medium text-slate-500">{t.zone}</span>
                    </div>
                    <div className="mt-2">
                      <span
                        className={`inline-block rounded-lg px-2.5 py-1 text-[11px] font-bold ${badgeColor}`}
                      >
                        {statusText}
                      </span>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-1 text-xs font-semibold text-slate-700">
                    {ord ? (
                      <span className="font-mono text-sm font-extrabold text-[#1D2630] tabular-nums">
                        {formatMXN(ord.total)}
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-slate-500">
                        <Users className="h-3.5 w-3.5 shrink-0" />
                        <span>{t.capacity} pers.</span>
                      </span>
                    )}
                    <span className="text-[11px] font-bold text-[#1D3A40] underline lg:hidden">
                      Abrir
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* RIGHT: Desktop Comanda Side Panel */}
      <aside className="hidden lg:flex lg:w-[360px] lg:shrink-0 lg:flex-col lg:border-l lg:border-slate-200 lg:min-h-0">
        {renderComandaContent(false)}
      </aside>

      {/* MOBILE / TABLET: Slide-up Comanda Drawer when user taps a table */}
      {mobileDetailOpen && selectedTable && (
        <div
          className="fixed inset-0 z-50 flex items-end bg-black/45 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileDetailOpen(false)}
        >
          <div
            className="max-h-[82vh] w-full overflow-hidden rounded-t-3xl bg-white shadow-2xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {renderComandaContent(true)}
          </div>
        </div>
      )}

      {checkoutOrder && (
        <CheckoutModal
          order={checkoutOrder}
          cashierName={ROLE_META[role].defaultUser}
          onClose={() => setCheckoutOrder(null)}
          onPaid={() => setCheckoutOrder(null)}
        />
      )}
    </div>
  );
};
