import React, { useMemo, useState } from 'react';
import {
  Search,
  Plus,
  Minus,
  Trash2,
  Save,
  Flame,
  Calculator,
  LayoutDashboard,
  MessageSquarePlus,
  ChevronUp,
  ChevronDown,
  ShoppingBag,
  X,
  UtensilsCrossed,
} from 'lucide-react';
import { AppModule, CategoryId, MenuItem, Order, OrderItem, UserRole } from '../types/pos';
import { CATEGORIES, formatMXN, QUICK_NOTES, ROLE_META } from '../data/seedData';
import { usePOS } from '../context/POSContext';
import { CategoryIllustration, ProductMedia } from './BrandAssets';
import { POSCalculator } from './POSCalculator';
import { CheckoutModal } from './CheckoutModal';

interface POSModuleProps {
  role: UserRole;
  selectedTableId?: string;
  onSelectModule: (mod: AppModule) => void;
  onTableChange: (tableId?: string) => void;
}

export const POSModule: React.FC<POSModuleProps> = ({
  role,
  selectedTableId,
  onSelectModule,
  onTableChange,
}) => {
  const { state, addOrUpdateOrder, notify } = usePOS();
  const [selectedCategory, setSelectedCategory] = useState<'all' | CategoryId>('all');
  const [search, setSearch] = useState('');
  const [orderType, setOrderType] = useState<'mesa' | 'llevar'>(
    selectedTableId ? 'mesa' : role === 'cajero' ? 'llevar' : 'mesa'
  );
  const [tableId, setTableId] = useState<string | undefined>(
    selectedTableId || (role === 'cajero' ? undefined : 't-14')
  );
  const [customerName, setCustomerName] = useState('');
  const [guests, setGuests] = useState(4);

  // Sync draft items when table changes
  const activeExistingOrder = useMemo(() => {
    if (orderType === 'llevar' || !tableId) return undefined;
    const t = state.tables.find((tb) => tb.id === tableId);
    if (!t?.currentOrderId) return undefined;
    return state.orders.find((o) => o.id === t.currentOrderId && o.status !== 'pagada');
  }, [orderType, tableId, state.tables, state.orders]);

  const [draftItems, setDraftItems] = useState<OrderItem[]>(() =>
    activeExistingOrder ? activeExistingOrder.items : []
  );
  const [loadedOrderKey, setLoadedOrderKey] = useState<string>(
    activeExistingOrder?.id || 'new'
  );

  // Keep draft synced when switching table
  const currentKey = orderType === 'llevar' ? 'llevar' : activeExistingOrder?.id || `empty-${tableId}`;
  if (currentKey !== loadedOrderKey) {
    setLoadedOrderKey(currentKey);
    if (orderType === 'mesa' && activeExistingOrder) {
      setDraftItems(activeExistingOrder.items);
      setGuests(activeExistingOrder.guests || 4);
    } else {
      setDraftItems([]);
    }
  }

  // Default calculator OPEN on POS as explicitly requested
  const [showCalculator, setShowCalculator] = useState(true);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [mobileSheetTab, setMobileSheetTab] = useState<'orden' | 'calculadora'>('orden');
  const [noteItemLine, setNoteItemLine] = useState<OrderItem | null>(null);
  const [noteText, setNoteText] = useState('');
  const [checkoutOrder, setCheckoutOrder] = useState<Order | null>(null);
  const [quickCash, setQuickCash] = useState<number | undefined>(undefined);

  const filteredProducts = useMemo(() => {
    return state.menu.filter((item) => {
      if (!item.available) return false;
      if (selectedCategory !== 'all' && item.categoryId !== selectedCategory) return false;
      if (
        search.trim() &&
        !item.name.toLowerCase().includes(search.toLowerCase()) &&
        !(item.description || '').toLowerCase().includes(search.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [state.menu, selectedCategory, search]);

  const subtotal = useMemo(
    () => Number(draftItems.reduce((acc, i) => acc + i.price * i.qty, 0).toFixed(2)),
    [draftItems]
  );
  const iva = Number((subtotal * 0.16).toFixed(2));
  const total = Number((subtotal + iva).toFixed(2));
  const totalCount = draftItems.reduce((acc, i) => acc + i.qty, 0);

  const addProduct = (item: MenuItem) => {
    setDraftItems((prev) => {
      const idx = prev.findIndex((x) => x.menuItemId === item.id && !x.notes && !x.sentAt);
      if (idx >= 0) {
        return prev.map((x, i) => (i === idx ? { ...x, qty: x.qty + 1 } : x));
      }
      return [
        ...prev,
        {
          lineId: `line-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          menuItemId: item.id,
          name: item.name,
          price: item.price,
          qty: 1,
          station: item.station,
          status: 'pendiente',
        },
      ];
    });
  };

  const updateQty = (lineId: string, delta: number) => {
    setDraftItems((prev) =>
      prev
        .map((x) => (x.lineId === lineId ? { ...x, qty: x.qty + delta } : x))
        .filter((x) => x.qty > 0)
    );
  };

  const removeLine = (lineId: string) => {
    setDraftItems((prev) => prev.filter((x) => x.lineId !== lineId));
  };

  const openNoteModal = (line: OrderItem) => {
    setNoteItemLine(line);
    setNoteText(line.notes || '');
  };

  const saveNote = () => {
    if (!noteItemLine) return;
    setDraftItems((prev) =>
      prev.map((x) =>
        x.lineId === noteItemLine.lineId ? { ...x, notes: noteText.trim() || undefined } : x
      )
    );
    setNoteItemLine(null);
  };

  const handleSaveOrSend = (sendToKitchen: boolean) => {
    if (draftItems.length === 0) {
      notify('Agrega al menos un platillo o bebida', 'warning');
      return;
    }
    const saved = addOrUpdateOrder({
      orderId: orderType === 'mesa' ? activeExistingOrder?.id : undefined,
      type: orderType,
      tableId: orderType === 'mesa' ? tableId : undefined,
      customerName: orderType === 'llevar' ? customerName || undefined : undefined,
      guests,
      waiterName: ROLE_META[role].defaultUser,
      items: draftItems,
      sendToKitchen,
    });
    setDraftItems(saved.items);
    setLoadedOrderKey(saved.id);
    if (orderType === 'llevar' && sendToKitchen) {
      setCustomerName('');
      setDraftItems([]);
      setLoadedOrderKey('llevar-new');
    }
  };

  const handleOpenCheckout = () => {
    if (draftItems.length === 0) {
      notify('No hay productos en la comanda para cobrar', 'warning');
      return;
    }
    const saved = addOrUpdateOrder({
      orderId: orderType === 'mesa' ? activeExistingOrder?.id : undefined,
      type: orderType,
      tableId: orderType === 'mesa' ? tableId : undefined,
      customerName: orderType === 'llevar' ? customerName || 'Mostrador' : undefined,
      guests,
      waiterName: ROLE_META[role].defaultUser,
      items: draftItems,
      sendToKitchen: false,
    });
    setCheckoutOrder(saved);
  };

  const selectedTable = tableId ? state.tables.find((t) => t.id === tableId) : undefined;

  return (
    <div className="flex h-[calc(100vh-3.5rem)] w-full flex-col lg:h-[calc(100vh-4rem)] lg:flex-row overflow-hidden">
      {/* LEFT: Colorful Category Tiles Rail (Desktop/Tablet) matching Image 1 */}
      <aside className="hidden lg:flex w-[144px] xl:w-[164px] shrink-0 flex-col gap-2.5 overflow-y-auto border-r border-slate-200 bg-white p-2.5">
        <button
          type="button"
          onClick={() => setSelectedCategory('all')}
          className={`flex items-center justify-center rounded-xl py-2.5 text-xs font-bold transition cursor-pointer ${
            selectedCategory === 'all'
              ? 'bg-[#1D3A40] text-white shadow-sm'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          Todo el Menú
        </button>
        {CATEGORIES.map((cat) => {
          const active = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`group flex flex-col items-center justify-center gap-1 rounded-2xl px-2 py-3 text-center text-white transition-all duration-150 active:scale-[0.97] cursor-pointer ${
                active ? 'ring-3 ring-[#1D3A40] ring-offset-2 scale-[1.01]' : 'hover:opacity-95'
              }`}
              style={{ backgroundColor: cat.color }}
            >
              <CategoryIllustration categoryId={cat.id} className="h-12 w-12 drop-shadow-sm" />
              <span className="text-[12px] font-bold leading-tight">{cat.name}</span>
            </button>
          );
        })}
      </aside>

      {/* CENTER: Search Toolbar + Mobile Category Pills + Product Cards Grid */}
      <section className="flex min-w-0 flex-1 flex-col overflow-hidden bg-[#F4F6F8]">
        {/* Top Context & Search Bar */}
        <div className="shrink-0 space-y-2.5 border-b border-slate-200 bg-white px-3 py-2.5 sm:px-4 sm:py-3">
          <div className="flex flex-wrap items-center gap-2">
            {/* Order Type Switch */}
            <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => {
                  setOrderType('mesa');
                  if (!tableId) setTableId('t-14');
                }}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold transition cursor-pointer whitespace-nowrap ${
                  orderType === 'mesa'
                    ? 'bg-white text-[#1D3A40] shadow-xs'
                    : 'text-slate-600 hover:text-[#1D3A40]'
                }`}
              >
                <UtensilsCrossed className="h-3.5 w-3.5" />
                <span>Mesa</span>
              </button>
              <button
                type="button"
                onClick={() => setOrderType('llevar')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold transition cursor-pointer whitespace-nowrap ${
                  orderType === 'llevar'
                    ? 'bg-white text-[#1D3A40] shadow-xs'
                    : 'text-slate-600 hover:text-[#1D3A40]'
                }`}
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                <span>Para Llevar</span>
              </button>
            </div>

            {orderType === 'mesa' ? (
              <select
                value={tableId || ''}
                onChange={(e) => {
                  setTableId(e.target.value);
                  onTableChange(e.target.value);
                }}
                aria-label="Seleccionar mesa"
                className="h-9 rounded-xl border border-slate-200 bg-[#F8FAFC] px-2.5 text-xs font-bold text-[#1D3A40] outline-none focus:border-[#1D3A40]"
              >
                {state.tables.map((t) => (
                  <option key={t.id} value={t.id}>
                    Mesa {t.number} ({t.status === 'libre' ? 'Libre' : t.status === 'ocupada' ? 'Ocupada' : t.status === 'por_cobrar' ? 'Por cobrar' : t.status === 'lista' ? 'Lista' : 'Limpieza'})
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                placeholder="Nombre cliente (opcional)"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="h-9 w-40 rounded-xl border border-slate-200 bg-[#F8FAFC] px-2.5 text-xs font-medium outline-none focus:border-[#1D3A40]"
              />
            )}

            {/* Search */}
            <div className="relative flex-1 min-w-[160px]">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                placeholder="Buscar platillo o bebida..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="h-9 w-full rounded-xl border border-slate-200 bg-[#F4F6F8] pl-9 pr-3 text-sm outline-none focus:border-[#1D3A40] focus:bg-white transition"
              />
            </div>

            {/* Prominent Dashboard Button right inside POS toolbar */}
            <button
              type="button"
              onClick={() => onSelectModule('dashboard')}
              className="hidden sm:inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#1D3A40]/20 bg-[#1D3A40]/6 px-3 text-xs font-bold text-[#1D3A40] hover:bg-[#1D3A40] hover:text-white transition whitespace-nowrap cursor-pointer"
            >
              <LayoutDashboard className="h-3.5 w-3.5" />
              <span>Dashboard</span>
            </button>

            {/* Mobile calculator toggle */}
            <button
              type="button"
              onClick={() => {
                setMobileSheetTab('calculadora');
                setMobileSheetOpen(true);
              }}
              className="inline-flex h-9 items-center justify-center gap-1 rounded-xl bg-[#1D3A40] px-2.5 text-xs font-bold text-white lg:hidden cursor-pointer"
              aria-label="Abrir calculadora"
            >
              <Calculator className="h-4 w-4" />
            </button>
          </div>

          {/* Mobile/Tablet Category Strip matching Image 4 */}
          <div className="flex gap-2 overflow-x-auto pb-0.5 no-scrollbar lg:hidden">
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                selectedCategory === 'all'
                  ? 'bg-[#1D3A40] text-white'
                  : 'bg-slate-200 text-slate-700'
              }`}
            >
              Todos
            </button>
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold text-white transition cursor-pointer ${
                  selectedCategory === cat.id ? 'ring-2 ring-[#1D3A40] ring-offset-1' : 'opacity-90'
                }`}
                style={{ backgroundColor: cat.color }}
              >
                {cat.shortName}
              </button>
            ))}
          </div>
        </div>

        {/* Product Grid */}
        <div className="flex-1 overflow-y-auto p-3 pb-36 sm:p-4 lg:pb-6">
          {filteredProducts.length === 0 ? (
            <div className="flex h-60 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center">
              <Search className="mb-2 h-8 w-8 text-slate-300" />
              <p className="text-sm font-semibold text-slate-700">
                No se encontraron platillos
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setSelectedCategory('all');
                }}
                className="mt-3 rounded-lg bg-[#1D3A40] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                Ver todo el menú
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 sm:gap-3.5">
              {filteredProducts.map((item) => {
                const qtyInCart = draftItems
                  .filter((d) => d.menuItemId === item.id)
                  .reduce((a, b) => a + b.qty, 0);
                return (
                  <div
                    key={item.id}
                    onClick={() => addProduct(item)}
                    className="group relative flex overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs transition-all duration-150 hover:border-[#1D3A40]/30 hover:shadow-md active:scale-[0.98] cursor-pointer sm:flex-col"
                  >
                    {/* Image / Illustration */}
                    <ProductMedia
                      item={item}
                      className="h-24 w-28 shrink-0 sm:h-32 sm:w-full"
                    />
                    {qtyInCart > 0 && (
                      <div className="absolute left-2 top-2 flex h-6 min-w-[24px] items-center justify-center rounded-full bg-[#E55A3C] px-1.5 text-xs font-bold text-white shadow-sm tabular-nums">
                        {qtyInCart}
                      </div>
                    )}
                    {/* Details */}
                    <div className="flex flex-1 flex-col justify-between p-2.5 sm:p-3">
                      <div>
                        <h3 className="font-display text-sm font-bold leading-snug text-[#1D2630] line-clamp-2">
                          {item.name}
                        </h3>
                      </div>
                      <div className="mt-2 flex items-center justify-between gap-2">
                        <span className="font-mono text-sm font-bold text-[#1D3A40] tabular-nums">
                          {formatMXN(item.price)}
                        </span>
                        <span className="inline-flex h-7 items-center gap-1 rounded-lg bg-[#F1F5F9] px-2 text-xs font-bold text-[#1D3A40] group-hover:bg-[#E55A3C] group-hover:text-white transition">
                          <Plus className="h-3.5 w-3.5" />
                          <span className="sm:hidden">Añadir</span>
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* RIGHT: Comanda + Built-in Calculator Panel (Desktop) matching Image 1 */}
      <aside className="hidden lg:flex w-[340px] xl:w-[372px] shrink-0 flex-col border-l border-slate-200 bg-white overflow-hidden">
        {/* Order Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
          <div>
            <h2 className="font-display text-sm font-bold text-[#1D2630]">
              {orderType === 'mesa' && selectedTable
                ? `Orden - Mesa ${selectedTable.number} (${guests} Pers.)`
                : 'Orden - Para Llevar'}
            </h2>
            <div className="text-[11px] text-slate-500">
              {activeExistingOrder ? `Folio ${activeExistingOrder.folio} · ` : ''}
              {totalCount} {totalCount === 1 ? 'artículo' : 'artículos'}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowCalculator((s) => !s)}
            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
              showCalculator
                ? 'bg-[#1D3A40] text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Calculator className="h-3.5 w-3.5" />
            <span>Calc</span>
          </button>
        </div>

        {/* Cart Items List */}
        <div className="flex-1 overflow-y-auto divide-y divide-slate-100 px-4">
          {draftItems.length === 0 ? (
            <div className="flex h-32 flex-col items-center justify-center text-center text-xs text-slate-400">
              Toca un platillo para agregarlo a la comanda
            </div>
          ) : (
            draftItems.map((line) => (
              <div key={line.lineId} className="py-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-semibold text-[#1D2630] leading-snug">
                      {line.qty} × {line.name}
                    </div>
                    {line.notes && (
                      <div className="mt-0.5 text-[11px] text-amber-700">
                        Nota: {line.notes}
                      </div>
                    )}
                  </div>
                  <div className="font-mono text-sm font-bold text-[#1D2630] tabular-nums shrink-0">
                    {formatMXN(line.qty * line.price)}
                  </div>
                </div>
                <div className="mt-1.5 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => updateQty(line.lineId, -1)}
                      className="flex h-6 w-6 items-center justify-center rounded-md bg-slate-100 text-slate-700 hover:bg-slate-200 cursor-pointer"
                      aria-label="Restar"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-6 text-center font-mono text-xs font-bold tabular-nums">
                      {line.qty}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQty(line.lineId, 1)}
                      className="flex h-6 w-6 items-center justify-center rounded-md bg-slate-100 text-slate-700 hover:bg-slate-200 cursor-pointer"
                      aria-label="Sumar"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => openNoteModal(line)}
                      className="ml-1 inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold text-[#1D3A40] hover:bg-slate-100 cursor-pointer"
                    >
                      <MessageSquarePlus className="h-3.5 w-3.5" />
                      <span>Nota</span>
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeLine(line.lineId)}
                    className="rounded-md p-1 text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                    aria-label="Eliminar"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Built-in Calculator (DEFAULT OPEN!) */}
        {showCalculator && (
          <div className="border-t border-slate-200 px-3 pt-2.5">
            <POSCalculator
              orderTotal={total}
              onApplyQuickCash={(amt) => setQuickCash(amt)}
              compact
            />
          </div>
        )}

        {/* Totals & Primary CTAs matching Image 1 */}
        <div className="shrink-0 space-y-2.5 border-t border-slate-200 bg-white px-4 py-3">
          <div className="space-y-1 text-xs">
            <div className="flex justify-between text-slate-500">
              <span>Subtotal</span>
              <span className="font-mono font-semibold text-slate-800 tabular-nums">
                {formatMXN(subtotal)}
              </span>
            </div>
            <div className="flex justify-between text-slate-500">
              <span>IVA (16%)</span>
              <span className="font-mono font-semibold text-slate-800 tabular-nums">
                {formatMXN(iva)}
              </span>
            </div>
            <div className="flex justify-between pt-1 text-base font-extrabold text-[#1D2630]">
              <span>Total</span>
              <span className="font-mono tabular-nums">{formatMXN(total)}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleSaveOrSend(false)}
              className="flex h-10 items-center justify-center gap-1.5 rounded-xl bg-[#3B82F6] text-xs font-bold text-white hover:bg-[#2563EB] active:scale-[0.98] transition cursor-pointer"
            >
              <Save className="h-3.5 w-3.5" />
              <span>Guardar</span>
            </button>
            <button
              type="button"
              onClick={() => handleSaveOrSend(true)}
              className="flex h-10 items-center justify-center gap-1.5 rounded-xl bg-[#E55A3C] text-xs font-bold text-white hover:bg-[#CF492D] active:scale-[0.98] transition cursor-pointer"
            >
              <Flame className="h-3.5 w-3.5" />
              <span>Enviar Cocina</span>
            </button>
          </div>

          {role !== 'mesero' && (
            <button
              type="button"
              onClick={handleOpenCheckout}
              className="flex h-12 w-full items-center justify-between rounded-xl bg-[#12B76A] px-4 text-sm font-bold text-white hover:bg-[#0F9F5B] active:scale-[0.99] transition cursor-pointer"
            >
              <span>Pagar / Cobrar</span>
              <span className="font-mono tabular-nums">{formatMXN(total)}</span>
            </button>
          )}
        </div>
      </aside>

      {/* MOBILE: Bottom Sheet Drawer ("Mi Comanda") matching Image 4 */}
      <div className="fixed bottom-16 left-0 right-0 z-30 lg:hidden">
        <div
          className={`rounded-t-2xl border-t border-slate-200 bg-white shadow-[0_-8px_24px_rgba(0,0,0,0.08)] transition-all duration-200 ${
            mobileSheetOpen ? 'max-h-[72vh] flex flex-col' : ''
          }`}
        >
          {/* Sheet Header Handle */}
          <button
            type="button"
            onClick={() => setMobileSheetOpen((o) => !o)}
            className="flex w-full items-center justify-between px-4 py-2.5 text-left cursor-pointer"
          >
            <div className="min-w-0">
              <div className="font-display text-sm font-bold text-[#1D2630] truncate">
                Mi Comanda ({totalCount}) ·{' '}
                {orderType === 'mesa' && selectedTable
                  ? `Mesa ${selectedTable.number}`
                  : 'Para Llevar'}
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span className="font-mono text-sm font-extrabold text-[#1D3A40] tabular-nums">
                {formatMXN(total)}
              </span>
              {mobileSheetOpen ? (
                <ChevronDown className="h-5 w-5 text-slate-500" />
              ) : (
                <ChevronUp className="h-5 w-5 text-slate-500" />
              )}
            </div>
          </button>

          {/* Compact Action Row when collapsed */}
          {!mobileSheetOpen && (
            <div className="grid grid-cols-2 gap-2 px-3 pb-3">
              <button
                type="button"
                onClick={() => {
                  setMobileSheetTab('calculadora');
                  setMobileSheetOpen(true);
                }}
                className="flex h-10 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white text-xs font-bold text-[#1D3A40] cursor-pointer"
              >
                <Calculator className="h-4 w-4" />
                <span>Calculadora</span>
              </button>
              <button
                type="button"
                onClick={() => handleSaveOrSend(true)}
                className="flex h-10 items-center justify-center gap-1.5 rounded-xl bg-[#E55A3C] text-xs font-bold text-white cursor-pointer"
              >
                <Flame className="h-4 w-4" />
                <span>Enviar Cocina</span>
              </button>
            </div>
          )}

          {/* Expanded Mobile Sheet Content */}
          {mobileSheetOpen && (
            <div className="flex flex-1 flex-col overflow-hidden border-t border-slate-100">
              <div className="grid grid-cols-2 gap-1 bg-slate-100 p-1 mx-3 mt-2 rounded-xl">
                <button
                  type="button"
                  onClick={() => setMobileSheetTab('orden')}
                  className={`rounded-lg py-1.5 text-xs font-bold transition cursor-pointer ${
                    mobileSheetTab === 'orden' ? 'bg-white text-[#1D3A40] shadow-xs' : 'text-slate-600'
                  }`}
                >
                  Platillos ({totalCount})
                </button>
                <button
                  type="button"
                  onClick={() => setMobileSheetTab('calculadora')}
                  className={`rounded-lg py-1.5 text-xs font-bold transition cursor-pointer ${
                    mobileSheetTab === 'calculadora' ? 'bg-white text-[#1D3A40] shadow-xs' : 'text-slate-600'
                  }`}
                >
                  Calculadora
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-4 py-3">
                {mobileSheetTab === 'calculadora' ? (
                  <POSCalculator orderTotal={total} onApplyQuickCash={setQuickCash} />
                ) : draftItems.length === 0 ? (
                  <div className="py-8 text-center text-xs text-slate-400">
                    Agrega platillos desde el catálogo
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {draftItems.map((line) => (
                      <div key={line.lineId} className="py-2.5 flex items-center justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <div className="text-sm font-semibold truncate">
                            {line.qty}× {line.name}
                          </div>
                          {line.notes && (
                            <div className="text-[11px] text-amber-700">{line.notes}</div>
                          )}
                          <div className="mt-1 flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => updateQty(line.lineId, -1)}
                              className="h-7 w-7 rounded-md bg-slate-100 flex items-center justify-center"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="font-mono text-xs font-bold tabular-nums">{line.qty}</span>
                            <button
                              type="button"
                              onClick={() => updateQty(line.lineId, 1)}
                              className="h-7 w-7 rounded-md bg-slate-100 flex items-center justify-center"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => openNoteModal(line)}
                              className="ml-1 text-[11px] font-semibold text-[#1D3A40] underline"
                            >
                              Nota
                            </button>
                          </div>
                        </div>
                        <span className="font-mono text-sm font-bold tabular-nums">
                          {formatMXN(line.qty * line.price)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2 border-t border-slate-100 p-3">
                <button
                  type="button"
                  onClick={() => handleSaveOrSend(true)}
                  className="flex h-11 items-center justify-center gap-1.5 rounded-xl bg-[#E55A3C] text-xs font-bold text-white cursor-pointer"
                >
                  <Flame className="h-4 w-4" />
                  <span>Enviar Cocina</span>
                </button>
                {role !== 'mesero' ? (
                  <button
                    type="button"
                    onClick={handleOpenCheckout}
                    className="flex h-11 items-center justify-center gap-1.5 rounded-xl bg-[#12B76A] text-xs font-bold text-white cursor-pointer"
                  >
                    <span>Cobrar {formatMXN(total)}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleSaveOrSend(false)}
                    className="flex h-11 items-center justify-center gap-1.5 rounded-xl bg-[#3B82F6] text-xs font-bold text-white cursor-pointer"
                  >
                    <Save className="h-4 w-4" />
                    <span>Guardar</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Special Kitchen Note Modal */}
      {noteItemLine && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          onClick={() => setNoteItemLine(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-base font-bold text-[#1D2630]">
                  Notas para Cocina / Barra
                </h3>
                <p className="text-xs text-slate-500">{noteItemLine.name}</p>
              </div>
              <button
                type="button"
                onClick={() => setNoteItemLine(null)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {QUICK_NOTES.map((qn) => (
                <button
                  key={qn}
                  type="button"
                  onClick={() =>
                    setNoteText((prev) =>
                      prev.includes(qn) ? prev : prev ? `${prev}, ${qn}` : qn
                    )
                  }
                  className="rounded-lg border border-slate-200 bg-[#F8FAFC] px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:border-[#E55A3C] hover:text-[#E55A3C] cursor-pointer"
                >
                  {qn}
                </button>
              ))}
            </div>
            <textarea
              rows={2}
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              placeholder="Ej. Sin cebolla, salsa verde aparte, término medio..."
              className="mt-3 w-full rounded-xl border border-slate-300 p-3 text-sm outline-none focus:border-[#1D3A40]"
            />
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setNoteItemLine(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={saveNote}
                className="rounded-xl bg-[#E55A3C] px-4 py-2 text-xs font-bold text-white hover:bg-[#CF492D] cursor-pointer"
              >
                Guardar nota
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Checkout Modal */}
      {checkoutOrder && (
        <CheckoutModal
          order={checkoutOrder}
          cashierName={ROLE_META[role].defaultUser}
          initialCash={quickCash}
          onClose={() => setCheckoutOrder(null)}
          onPaid={() => {
            setDraftItems([]);
            setCustomerName('');
            setLoadedOrderKey(`paid-${Date.now()}`);
          }}
        />
      )}
    </div>
  );
};
