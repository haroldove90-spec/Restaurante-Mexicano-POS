import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  Expense,
  InventoryItem,
  ItemPrepStatus,
  MenuItem,
  Order,
  OrderItem,
  PaymentMethod,
  POSState,
  RestaurantTable,
  StaffMember,
  Transaction,
  UserRole,
} from '../types/pos';
import { INITIAL_POS_STATE, ROLE_META } from '../data/seedData';

const STORAGE_KEY = 'el_comal_pos_state_v1';
const IVA_RATE = 0.16;

function computeTotals(items: OrderItem[], tip = 0) {
  const subtotal = Number(
    items.reduce((acc, item) => acc + item.price * item.qty, 0).toFixed(2)
  );
  const iva = Number((subtotal * IVA_RATE).toFixed(2));
  const total = Number((subtotal + iva + tip).toFixed(2));
  return { subtotal, iva, tip, total };
}

function loadState(): POSState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_POS_STATE;
    const parsed = JSON.parse(raw) as POSState;
    if (!parsed || !Array.isArray(parsed.menu) || !Array.isArray(parsed.tables)) {
      return INITIAL_POS_STATE;
    }
    return {
      ...INITIAL_POS_STATE,
      ...parsed,
      menu: parsed.menu.length > 0 ? parsed.menu : INITIAL_POS_STATE.menu,
      tables: parsed.tables.length > 0 ? parsed.tables : INITIAL_POS_STATE.tables,
    };
  } catch {
    return INITIAL_POS_STATE;
  }
}

interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'info' | 'warning';
}

interface POSContextValue {
  state: POSState;
  toasts: ToastMessage[];
  notify: (message: string, type?: ToastMessage['type']) => void;
  // Draft/Order operations
  addOrUpdateOrder: (params: {
    orderId?: string;
    type: 'mesa' | 'llevar';
    tableId?: string;
    customerName?: string;
    guests: number;
    waiterName: string;
    items: OrderItem[];
    sendToKitchen: boolean;
  }) => Order;
  openOrGetTableOrder: (tableId: string, guests: number, waiterName: string) => Order;
  requestBillForTable: (tableId: string) => void;
  markTableClean: (tableId: string) => void;
  updateOrderItemStatus: (orderId: string, lineId: string, status: ItemPrepStatus) => void;
  markTicketStatus: (orderId: string, station: 'all' | 'cocina' | 'barra', status: ItemPrepStatus) => void;
  deliverOrderReadyItems: (orderId: string) => void;
  chargeOrder: (params: {
    orderId: string;
    paymentMethod: PaymentMethod;
    mixedBreakdown?: { efectivo: number; tarjeta: number; transferencia: number };
    tip: number;
    amountReceived?: number;
    changeGiven?: number;
    cashierName: string;
    partialAmount?: number;
  }) => Transaction | null;
  // Menu CRUD
  saveMenuItem: (item: MenuItem) => void;
  deleteMenuItem: (id: string) => void;
  toggleMenuAvailability: (id: string) => void;
  // Inventory CRUD
  adjustInventory: (id: string, delta: number) => void;
  saveInventoryItem: (item: InventoryItem) => void;
  // Staff CRUD
  saveStaffMember: (member: StaffMember) => void;
  deleteStaffMember: (id: string) => void;
  toggleStaffActive: (id: string) => void;
  // Cash shift & expenses
  openShift: (initialFloat: number, shiftName: 'Comida' | 'Cena', openedBy: string) => void;
  closeShift: (countedCash: number) => void;
  addExpense: (expense: Omit<Expense, 'id' | 'createdAt'>) => void;
  deleteExpense: (id: string) => void;
  // Notifications
  markAllNotificationsRead: () => void;
  // Utility
  resetDemoData: () => void;
  getTableById: (id: string) => RestaurantTable | undefined;
  getRoleDisplayName: (role: UserRole) => string;
}

const POSContext = createContext<POSContextValue | null>(null);

export const POSProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<POSState>(() => loadState());
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const notify = useCallback((message: string, type: ToastMessage['type'] = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, message, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage quota safe fallback
    }
  }, [state]);

  // Cross-tab live synchronization
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          setState(JSON.parse(e.newValue) as POSState);
        } catch {
          // ignore malformed storage value
        }
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const deductInventoryForItems = (
    inventory: InventoryItem[],
    menu: MenuItem[],
    items: OrderItem[]
  ): InventoryItem[] => {
    const deductions: Record<string, number> = {};
    items.forEach((oi) => {
      const mItem = menu.find((m) => m.id === oi.menuItemId);
      if (!mItem?.ingredients) return;
      mItem.ingredients.forEach((link) => {
        deductions[link.inventoryId] = (deductions[link.inventoryId] || 0) + link.qty * oi.qty;
      });
    });
    if (Object.keys(deductions).length === 0) return inventory;
    return inventory.map((inv) => {
      const dec = deductions[inv.id];
      if (!dec) return inv;
      return {
        ...inv,
        stock: Math.max(0, Number((inv.stock - dec).toFixed(2))),
      };
    });
  };

  const addOrUpdateOrder: POSContextValue['addOrUpdateOrder'] = ({
    orderId,
    type,
    tableId,
    customerName,
    guests,
    waiterName,
    items,
    sendToKitchen,
  }) => {
    let createdOrUpdated!: Order;
    setState((prev) => {
      const now = Date.now();
      const targetTable = tableId ? prev.tables.find((t) => t.id === tableId) : undefined;
      const existingOrder =
        (orderId ? prev.orders.find((o) => o.id === orderId) : undefined) ||
        (targetTable?.currentOrderId
          ? prev.orders.find((o) => o.id === targetTable.currentOrderId && o.status !== 'pagada')
          : undefined);

      const newItemsOnly = items.filter((it) => !it.sentAt);
      const preparedItems: OrderItem[] = items.map((it) => ({
        ...it,
        status: sendToKitchen ? (it.status === 'entregado' || it.status === 'listo' ? it.status : it.status === 'preparando' ? 'preparando' : 'pendiente') : it.status,
        sentAt: sendToKitchen ? it.sentAt || now : it.sentAt,
      }));

      const totals = computeTotals(preparedItems, 0);

      if (existingOrder) {
        createdOrUpdated = {
          ...existingOrder,
          type,
          tableId: targetTable?.id ?? existingOrder.tableId,
          tableNumber: targetTable?.number ?? existingOrder.tableNumber,
          customerName: customerName ?? existingOrder.customerName,
          guests: guests || existingOrder.guests,
          waiterName: waiterName || existingOrder.waiterName,
          items: preparedItems,
          updatedAt: now,
          status: sendToKitchen ? 'en_cocina' : existingOrder.status,
          ...totals,
        };
      } else {
        const folio = `#${String(prev.nextFolio).padStart(4, '0')}`;
        createdOrUpdated = {
          id: `ord-${now}`,
          folio,
          type,
          tableId: targetTable?.id,
          tableNumber: targetTable?.number,
          customerName: customerName || (type === 'llevar' ? `Cliente ${folio}` : undefined),
          guests: guests || 1,
          waiterName,
          items: preparedItems,
          createdAt: now,
          updatedAt: now,
          status: sendToKitchen ? 'en_cocina' : 'abierta',
          ...totals,
        };
      }

      const nextOrders = existingOrder
        ? prev.orders.map((o) => (o.id === existingOrder.id ? createdOrUpdated : o))
        : [createdOrUpdated, ...prev.orders];

      const nextTables: RestaurantTable[] = targetTable
        ? prev.tables.map((t) =>
            t.id === targetTable.id
              ? {
                  ...t,
                  status: t.status === 'por_cobrar' ? ('por_cobrar' as const) : ('ocupada' as const),
                  currentOrderId: createdOrUpdated.id,
                  waiterName: t.waiterName || waiterName,
                  openedAt: t.openedAt || now,
                }
              : t
          )
        : prev.tables;

      const nextInventory =
        sendToKitchen && newItemsOnly.length > 0
          ? deductInventoryForItems(prev.inventory, prev.menu, newItemsOnly)
          : prev.inventory;

      return {
        ...prev,
        orders: nextOrders,
        tables: nextTables,
        inventory: nextInventory,
        nextFolio: existingOrder ? prev.nextFolio : prev.nextFolio + 1,
      };
    });

    notify(
      sendToKitchen
        ? 'Comanda enviada a Cocina / Barra'
        : 'Comanda guardada correctamente',
      'success'
    );
    return createdOrUpdated;
  };

  const openOrGetTableOrder = (tableId: string, guests: number, waiterName: string): Order => {
    const existingTable = state.tables.find((t) => t.id === tableId);
    if (existingTable?.currentOrderId) {
      const existing = state.orders.find((o) => o.id === existingTable.currentOrderId && o.status !== 'pagada');
      if (existing) return existing;
    }
    const now = Date.now();
    const folio = `#${String(state.nextFolio).padStart(4, '0')}`;
    const created: Order = {
      id: `ord-${now}`,
      folio,
      type: 'mesa',
      tableId,
      tableNumber: existingTable?.number,
      guests,
      waiterName,
      items: [],
      createdAt: now,
      updatedAt: now,
      status: 'abierta',
      subtotal: 0,
      iva: 0,
      tip: 0,
      total: 0,
    };
    setState((prev) => ({
      ...prev,
      orders: [created, ...prev.orders],
      tables: prev.tables.map((t) =>
        t.id === tableId
          ? { ...t, status: 'ocupada', currentOrderId: created.id, waiterName, openedAt: now }
          : t
      ),
      nextFolio: prev.nextFolio + 1,
    }));
    return created;
  };

  const requestBillForTable = (tableId: string) => {
    setState((prev) => {
      const table = prev.tables.find((t) => t.id === tableId);
      if (!table) return prev;
      return {
        ...prev,
        tables: prev.tables.map((t) =>
          t.id === tableId ? { ...t, status: 'por_cobrar' } : t
        ),
        orders: prev.orders.map((o) =>
          o.id === table.currentOrderId ? { ...o, status: 'por_cobrar' } : o
        ),
      };
    });
    notify('Cuenta solicitada — Mesa enviada a Caja', 'info');
  };

  const markTableClean = (tableId: string) => {
    setState((prev) => ({
      ...prev,
      tables: prev.tables.map((t) =>
        t.id === tableId
          ? { ...t, status: 'libre', currentOrderId: undefined, waiterName: undefined, openedAt: undefined }
          : t
      ),
    }));
    notify('Mesa limpia y disponible', 'success');
  };

  const updateOrderItemStatus = (orderId: string, lineId: string, status: ItemPrepStatus) => {
    setState((prev) => {
      const targetOrder = prev.orders.find((o) => o.id === orderId);
      if (!targetOrder) return prev;
      const now = Date.now();
      let readyItem: OrderItem | undefined;
      const updatedItems = targetOrder.items.map((it) => {
        if (it.lineId !== lineId) return it;
        const nextIt: OrderItem = {
          ...it,
          status,
          readyAt: status === 'listo' ? now : it.readyAt,
        };
        if (status === 'listo' && it.status !== 'listo') readyItem = nextIt;
        return nextIt;
      });

      const hasReady = updatedItems.some((it) => it.status === 'listo');
      const allDone = updatedItems.every((it) => it.status === 'listo' || it.status === 'entregado');
      const nextOrderStatus =
        targetOrder.status === 'por_cobrar' || targetOrder.status === 'pagada'
          ? targetOrder.status
          : allDone
            ? 'lista'
            : 'en_cocina';

      const nextNotifications = readyItem
        ? [
            {
              id: `notif-${now}-${Math.random().toString(36).slice(2, 5)}`,
              orderId,
              tableLabel: targetOrder.tableNumber ? `Mesa ${targetOrder.tableNumber}` : targetOrder.customerName || 'Para llevar',
              itemName: readyItem.name,
              qty: readyItem.qty,
              station: readyItem.station,
              createdAt: now,
              read: false,
            },
            ...prev.notifications,
          ].slice(0, 30)
        : prev.notifications;

      return {
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === orderId ? { ...o, items: updatedItems, status: nextOrderStatus, updatedAt: now } : o
        ),
        tables: targetOrder.tableId
          ? prev.tables.map((t) =>
              t.id === targetOrder.tableId && t.status !== 'por_cobrar'
                ? { ...t, status: hasReady ? 'lista' : 'ocupada' }
                : t
            )
          : prev.tables,
        notifications: nextNotifications,
      };
    });

    if (status === 'listo') {
      notify('Platillo listo — Mesero notificado', 'success');
    }
  };

  const markTicketStatus = (
    orderId: string,
    station: 'all' | 'cocina' | 'barra',
    status: ItemPrepStatus
  ) => {
    setState((prev) => {
      const targetOrder = prev.orders.find((o) => o.id === orderId);
      if (!targetOrder) return prev;
      const now = Date.now();
      const updatedItems = targetOrder.items.map((it) => {
        if (it.status === 'entregado') return it;
        if (station !== 'all' && it.station !== station) return it;
        return {
          ...it,
          status,
          readyAt: status === 'listo' ? now : it.readyAt,
        };
      });

      const hasReady = updatedItems.some((it) => it.status === 'listo');
      const allDone = updatedItems.every((it) => it.status === 'listo' || it.status === 'entregado');

      const nextNotifications =
        status === 'listo'
          ? [
              {
                id: `notif-${now}`,
                orderId,
                tableLabel: targetOrder.tableNumber ? `Mesa ${targetOrder.tableNumber}` : targetOrder.customerName || 'Para llevar',
                itemName: station === 'barra' ? 'Bebidas listas en Barra' : 'Comanda lista en Cocina',
                qty: updatedItems.filter((it) => (station === 'all' || it.station === station) && it.status === 'listo').length,
                station: station === 'barra' ? ('barra' as const) : ('cocina' as const),
                createdAt: now,
                read: false,
              },
              ...prev.notifications,
            ].slice(0, 30)
          : prev.notifications;

      return {
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === orderId
            ? {
                ...o,
                items: updatedItems,
                status: o.status === 'por_cobrar' ? 'por_cobrar' : allDone ? 'lista' : 'en_cocina',
                updatedAt: now,
              }
            : o
        ),
        tables: targetOrder.tableId
          ? prev.tables.map((t) =>
              t.id === targetOrder.tableId && t.status !== 'por_cobrar'
                ? { ...t, status: hasReady ? 'lista' : 'ocupada' }
                : t
            )
          : prev.tables,
        notifications: nextNotifications,
      };
    });

    notify(
      status === 'listo'
        ? 'Comanda marcada como LISTA'
        : 'Comanda en preparación',
      'success'
    );
  };

  const deliverOrderReadyItems = (orderId: string) => {
    setState((prev) => {
      const targetOrder = prev.orders.find((o) => o.id === orderId);
      if (!targetOrder) return prev;
      return {
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === orderId
            ? {
                ...o,
                status: o.status === 'por_cobrar' ? 'por_cobrar' : 'abierta',
                items: o.items.map((it) =>
                  it.status === 'listo' ? { ...it, status: 'entregado' } : it
                ),
              }
            : o
        ),
        tables: targetOrder.tableId
          ? prev.tables.map((t) =>
              t.id === targetOrder.tableId && t.status === 'lista'
                ? { ...t, status: 'ocupada' }
                : t
            )
          : prev.tables,
        notifications: prev.notifications.map((n) =>
          n.orderId === orderId ? { ...n, read: true } : n
        ),
      };
    });
    notify('Entrega confirmada en mesa', 'success');
  };

  const chargeOrder: POSContextValue['chargeOrder'] = ({
    orderId,
    paymentMethod,
    mixedBreakdown,
    tip,
    amountReceived,
    changeGiven,
    cashierName,
  }) => {
    const targetOrder = state.orders.find((o) => o.id === orderId);
    if (!targetOrder) return null;

    const now = Date.now();
    const totals = computeTotals(targetOrder.items, tip);
    const tx: Transaction = {
      id: `tx-${now}`,
      folio: targetOrder.folio,
      label: targetOrder.tableNumber
        ? `Mesa ${targetOrder.tableNumber}`
        : `Para Llevar ${targetOrder.folio}`,
      tableNumber: targetOrder.tableNumber,
      subtotal: totals.subtotal,
      iva: totals.iva,
      tip: totals.tip,
      total: totals.total,
      paymentMethod,
      mixedBreakdown,
      itemsSummary: targetOrder.items.map((it) => ({
        name: it.name,
        qty: it.qty,
        price: it.price,
      })),
      waiterName: targetOrder.waiterName,
      cashierName,
      paidAt: now,
    };

    setState((prev) => ({
      ...prev,
      transactions: [tx, ...prev.transactions],
      orders: prev.orders.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: 'pagada',
              paymentMethod,
              mixedBreakdown,
              ...totals,
              amountReceived,
              changeGiven,
              paidAt: now,
            }
          : o
      ),
      tables: targetOrder.tableId
        ? prev.tables.map((t) =>
            t.id === targetOrder.tableId
              ? {
                  ...t,
                  status: 'libre',
                  currentOrderId: undefined,
                  waiterName: undefined,
                  openedAt: undefined,
                }
              : t
          )
        : prev.tables,
    }));

    notify(`Cobro registrado (${tx.label}) — Mesa liberada`, 'success');
    return tx;
  };

  const saveMenuItem = (item: MenuItem) => {
    setState((prev) => {
      const exists = prev.menu.some((m) => m.id === item.id);
      return {
        ...prev,
        menu: exists
          ? prev.menu.map((m) => (m.id === item.id ? item : m))
          : [item, ...prev.menu],
      };
    });
    notify('Platillo guardado en el menú', 'success');
  };

  const deleteMenuItem = (id: string) => {
    setState((prev) => ({
      ...prev,
      menu: prev.menu.filter((m) => m.id !== id),
    }));
    notify('Platillo eliminado del menú', 'info');
  };

  const toggleMenuAvailability = (id: string) => {
    setState((prev) => ({
      ...prev,
      menu: prev.menu.map((m) =>
        m.id === id ? { ...m, available: !m.available } : m
      ),
    }));
  };

  const adjustInventory = (id: string, delta: number) => {
    setState((prev) => ({
      ...prev,
      inventory: prev.inventory.map((inv) =>
        inv.id === id
          ? { ...inv, stock: Math.max(0, Number((inv.stock + delta).toFixed(2))) }
          : inv
      ),
    }));
  };

  const saveInventoryItem = (item: InventoryItem) => {
    setState((prev) => {
      const exists = prev.inventory.some((i) => i.id === item.id);
      return {
        ...prev,
        inventory: exists
          ? prev.inventory.map((i) => (i.id === item.id ? item : i))
          : [item, ...prev.inventory],
      };
    });
    notify('Insumo actualizado en inventario', 'success');
  };

  const saveStaffMember = (member: StaffMember) => {
    setState((prev) => {
      const exists = prev.staff.some((s) => s.id === member.id);
      return {
        ...prev,
        staff: exists
          ? prev.staff.map((s) => (s.id === member.id ? member : s))
          : [member, ...prev.staff],
      };
    });
    notify('Empleado guardado correctamente', 'success');
  };

  const deleteStaffMember = (id: string) => {
    setState((prev) => ({
      ...prev,
      staff: prev.staff.filter((s) => s.id !== id),
    }));
    notify('Empleado dado de baja', 'info');
  };

  const toggleStaffActive = (id: string) => {
    setState((prev) => ({
      ...prev,
      staff: prev.staff.map((s) => (s.id === id ? { ...s, active: !s.active } : s)),
    }));
  };

  const openShift = (initialFloat: number, shiftName: 'Comida' | 'Cena', openedBy: string) => {
    setState((prev) => ({
      ...prev,
      shift: {
        isOpen: true,
        openedAt: Date.now(),
        openedBy,
        initialFloat,
        shiftName,
      },
    }));
    notify(`Turno ${shiftName} abierto con fondo inicial`, 'success');
  };

  const closeShift = (countedCash: number) => {
    setState((prev) => ({
      ...prev,
      shift: {
        ...prev.shift,
        isOpen: false,
        closedAt: Date.now(),
        closingCountedCash: countedCash,
      },
    }));
    notify('Corte de caja cerrado correctamente', 'success');
  };

  const addExpense = (expense: Omit<Expense, 'id' | 'createdAt'>) => {
    setState((prev) => ({
      ...prev,
      expenses: [
        { ...expense, id: `exp-${Date.now()}`, createdAt: Date.now() },
        ...prev.expenses,
      ],
    }));
    notify('Gasto menor registrado en caja', 'info');
  };

  const deleteExpense = (id: string) => {
    setState((prev) => ({
      ...prev,
      expenses: prev.expenses.filter((e) => e.id !== id),
    }));
  };

  const markAllNotificationsRead = () => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState(INITIAL_POS_STATE);
    notify('Datos de demostración restaurados', 'info');
  };

  const getTableById = (id: string) => state.tables.find((t) => t.id === id);
  const getRoleDisplayName = (role: UserRole) => ROLE_META[role].defaultUser;

  return (
    <POSContext.Provider
      value={{
        state,
        toasts,
        notify,
        addOrUpdateOrder,
        openOrGetTableOrder,
        requestBillForTable,
        markTableClean,
        updateOrderItemStatus,
        markTicketStatus,
        deliverOrderReadyItems,
        chargeOrder,
        saveMenuItem,
        deleteMenuItem,
        toggleMenuAvailability,
        adjustInventory,
        saveInventoryItem,
        saveStaffMember,
        deleteStaffMember,
        toggleStaffActive,
        openShift,
        closeShift,
        addExpense,
        deleteExpense,
        markAllNotificationsRead,
        resetDemoData,
        getTableById,
        getRoleDisplayName,
      }}
    >
      {children}
    </POSContext.Provider>
  );
};

export function usePOS() {
  const ctx = useContext(POSContext);
  if (!ctx) throw new Error('usePOS must be used inside POSProvider');
  return ctx;
}
