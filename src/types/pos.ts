export type UserRole = 'admin' | 'mesero' | 'cocina' | 'cajero';

export type AppModule =
  | 'pos'
  | 'dashboard'
  | 'mesas'
  | 'cocina'
  | 'cobro'
  | 'caja'
  | 'menu'
  | 'inventario'
  | 'personal'
  | 'reportes';

export type CategoryId =
  | 'tacos'
  | 'antojitos'
  | 'especialidades'
  | 'bebidas'
  | 'postres'
  | 'combos'
  | 'extras';

export type Station = 'cocina' | 'barra';

export type TableStatus = 'libre' | 'ocupada' | 'por_cobrar' | 'lista' | 'limpieza';

export type ItemPrepStatus = 'pendiente' | 'preparando' | 'listo' | 'entregado';

export type PaymentMethod = 'efectivo' | 'tarjeta' | 'transferencia' | 'mixto';

export interface Category {
  id: CategoryId;
  name: string;
  color: string;
  bgTint: string;
  shortName: string;
}

export interface ProductIngredientLink {
  inventoryId: string;
  qty: number;
}

export interface MenuItem {
  id: string;
  name: string;
  categoryId: CategoryId;
  price: number;
  image?: string;
  station: Station;
  available: boolean;
  description?: string;
  iconKey?: 'horchata' | 'jamaica' | 'refresco' | 'cerveza' | 'flan' | 'churros' | 'combo' | 'salsa' | 'guacamole' | 'queso' | 'sope' | 'chilaquiles' | 'default';
  ingredients?: ProductIngredientLink[];
}

export interface OrderItem {
  lineId: string;
  menuItemId: string;
  name: string;
  price: number;
  qty: number;
  notes?: string;
  station: Station;
  status: ItemPrepStatus;
  sentAt?: number;
  readyAt?: number;
}

export interface Order {
  id: string;
  folio: string;
  type: 'mesa' | 'llevar';
  tableId?: string;
  tableNumber?: number;
  customerName?: string;
  guests: number;
  waiterName: string;
  items: OrderItem[];
  createdAt: number;
  updatedAt: number;
  status: 'abierta' | 'en_cocina' | 'lista' | 'por_cobrar' | 'pagada';
  paymentMethod?: PaymentMethod;
  mixedBreakdown?: {
    efectivo: number;
    tarjeta: number;
    transferencia: number;
  };
  subtotal: number;
  iva: number;
  tip: number;
  total: number;
  amountReceived?: number;
  changeGiven?: number;
  paidAt?: number;
}

export interface RestaurantTable {
  id: string;
  number: number;
  capacity: number;
  status: TableStatus;
  zone: 'Salón' | 'Terraza' | 'Barra';
  currentOrderId?: string;
  waiterName?: string;
  openedAt?: number;
}

export interface InventoryItem {
  id: string;
  name: string;
  unit: string;
  stock: number;
  minStock: number;
  category: 'Proteínas' | 'Básicos' | 'Bebidas' | 'Verduras' | 'Lácteos';
  costPerUnit: number;
}

export interface StaffMember {
  id: string;
  name: string;
  role: UserRole;
  phone: string;
  shift: 'Matutino' | 'Vespertino' | 'Mixto';
  active: boolean;
  pin?: string;
}

export interface Expense {
  id: string;
  concept: string;
  category: 'Hielo' | 'Verdura/Limón' | 'Desechables' | 'Limpieza' | 'Otro';
  amount: number;
  createdAt: number;
  createdBy: string;
}

export interface CashShift {
  isOpen: boolean;
  openedAt?: number;
  closedAt?: number;
  openedBy: string;
  initialFloat: number;
  closingCountedCash?: number;
  shiftName: 'Comida' | 'Cena';
}

export interface Transaction {
  id: string;
  folio: string;
  label: string;
  tableNumber?: number;
  subtotal: number;
  iva: number;
  tip: number;
  total: number;
  paymentMethod: PaymentMethod;
  mixedBreakdown?: {
    efectivo: number;
    tarjeta: number;
    transferencia: number;
  };
  itemsSummary: Array<{ name: string; qty: number; price: number }>;
  waiterName: string;
  cashierName: string;
  paidAt: number;
}

export interface ReadyNotification {
  id: string;
  orderId: string;
  tableLabel: string;
  itemName: string;
  qty: number;
  station: Station;
  createdAt: number;
  read: boolean;
}

export interface POSState {
  menu: MenuItem[];
  tables: RestaurantTable[];
  orders: Order[];
  transactions: Transaction[];
  inventory: InventoryItem[];
  staff: StaffMember[];
  expenses: Expense[];
  shift: CashShift;
  notifications: ReadyNotification[];
  nextFolio: number;
}
