import React, { useState } from 'react';
import {
  LayoutDashboard,
  ShoppingCart,
  LayoutGrid,
  Flame,
  CreditCard,
  Vault,
  BookOpen,
  Package,
  Users,
  BarChart3,
  LogOut,
  Menu,
  X,
  Bell,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { AppModule, UserRole } from '../types/pos';
import { ROLE_META } from '../data/seedData';
import { usePOS } from '../context/POSContext';
import { BrandLogo } from './BrandAssets';
import { PWAInstallButton } from './PWAInstallButton';

interface NavItem {
  id: AppModule;
  label: string;
  shortLabel: string;
  icon: React.FC<{ className?: string }>;
}

const ALL_NAV_ITEMS: Record<AppModule, NavItem> = {
  pos: { id: 'pos', label: 'Punto de Venta (POS)', shortLabel: 'POS', icon: ShoppingCart },
  dashboard: { id: 'dashboard', label: 'Dashboard', shortLabel: 'Dashboard', icon: LayoutDashboard },
  mesas: { id: 'mesas', label: 'Mesas & Comandas', shortLabel: 'Mesas', icon: LayoutGrid },
  cocina: { id: 'cocina', label: 'Monitor Cocina / Barra', shortLabel: 'Cocina', icon: Flame },
  cobro: { id: 'cobro', label: 'Cobro Rápido / Cuentas', shortLabel: 'Cuentas', icon: CreditCard },
  caja: { id: 'caja', label: 'Apertura y Corte Caja', shortLabel: 'Caja', icon: Vault },
  menu: { id: 'menu', label: 'Menú & Precios', shortLabel: 'Menú', icon: BookOpen },
  inventario: { id: 'inventario', label: 'Inventario / Stock', shortLabel: 'Stock', icon: Package },
  personal: { id: 'personal', label: 'Personal & Turnos', shortLabel: 'Personal', icon: Users },
  reportes: { id: 'reportes', label: 'Reportes & Analítica', shortLabel: 'Reportes', icon: BarChart3 },
};

export const ROLE_MODULES: Record<UserRole, AppModule[]> = {
  admin: ['pos', 'dashboard', 'mesas', 'cocina', 'cobro', 'caja', 'menu', 'inventario', 'personal', 'reportes'],
  mesero: ['pos', 'mesas', 'dashboard'],
  cocina: ['cocina', 'menu', 'dashboard'],
  cajero: ['pos', 'cobro', 'caja', 'dashboard'],
};

interface AppShellProps {
  role: UserRole;
  activeModule: AppModule;
  onSelectModule: (mod: AppModule) => void;
  onLogout: () => void;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
  role,
  activeModule,
  onSelectModule,
  onLogout,
  children,
}) => {
  const { state, markAllNotificationsRead } = usePOS();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const meta = ROLE_META[role];
  const modules = ROLE_MODULES[role].map((id) => ALL_NAV_ITEMS[id]);
  const mobileModules = modules.slice(0, 5);
  const unreadNotifs = state.notifications.filter((n) => !n.read);
  const lowStockCount = state.inventory.filter((i) => i.stock <= i.minStock).length;
  const readyOrdersCount = state.orders.filter(
    (o) => o.status !== 'pagada' && o.items.some((i) => i.status === 'listo')
  ).length;
  const pendingBillsCount = state.tables.filter((t) => t.status === 'por_cobrar').length;

  const isDashboardView = activeModule === 'dashboard';
  const showQuickDashboardToggle = activeModule === 'pos';
  const hideDesktopSidebar = role === 'cajero' && activeModule === 'pos';

  return (
    <div className="flex min-h-screen w-full bg-[#F4F6F8] text-[#1D2630]">
      {/* Desktop Sidebar (#1D2630 navy matching Dashboard reference) */}
      {!hideDesktopSidebar && (
        <aside
          className={`hidden lg:flex lg:flex-col shrink-0 bg-[#1D2630] text-white transition-all duration-200 ${
            sidebarCollapsed ? 'w-[76px]' : 'w-[248px]'
          } sticky top-0 h-screen z-30`}
        >
        {/* Brand lockup */}
        <div className="flex h-16 items-center justify-between gap-2 border-b border-white/10 px-4">
          <div className="flex items-center gap-3 overflow-hidden">
            <BrandLogo size={36} />
            {!sidebarCollapsed && (
              <div className="min-w-0">
                <div className="font-display text-sm font-extrabold tracking-wide text-white truncate">
                  EL COMAL
                </div>
                <div className="text-[11px] text-slate-400 truncate">
                  Antojitos & Tacos
                </div>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={() => setSidebarCollapsed((c) => !c)}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-white/10 hover:text-white transition cursor-pointer"
            aria-label={sidebarCollapsed ? 'Expandir menú' : 'Contraer menú'}
          >
            {sidebarCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {modules.map((item) => {
            const Icon = item.icon;
            const active = activeModule === item.id;
            const badge =
              item.id === 'inventario' && lowStockCount > 0
                ? lowStockCount
                : item.id === 'cocina' && readyOrdersCount > 0
                  ? readyOrdersCount
                  : item.id === 'cobro' && pendingBillsCount > 0
                    ? pendingBillsCount
                    : 0;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectModule(item.id)}
                title={item.label}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#E55A3C] text-white shadow-sm'
                    : 'text-slate-300 hover:bg-white/8 hover:text-white'
                } ${sidebarCollapsed ? 'justify-center px-0' : ''}`}
              >
                <Icon className="h-4.5 w-4.5 shrink-0" />
                {!sidebarCollapsed && (
                  <>
                    <span className="flex-1 truncate text-left">{item.label}</span>
                    {badge > 0 && (
                      <span
                        className={`min-w-[20px] rounded-md px-1.5 py-0.5 text-center text-[11px] font-bold tabular-nums ${
                          active ? 'bg-white/25 text-white' : 'bg-[#E55A3C]/20 text-[#FCA5A5]'
                        }`}
                      >
                        {badge}
                      </span>
                    )}
                  </>
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom Profile & Session */}
        <div className="space-y-2 border-t border-white/10 p-3">
          {!sidebarCollapsed && (
            <div className="flex items-center gap-2.5 rounded-xl bg-white/6 px-3 py-2">
              <div
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                style={{ backgroundColor: meta.iconBg }}
              >
                {meta.defaultUser.slice(0, 1)}
              </div>
              <div className="min-w-0">
                <div className="truncate text-xs font-semibold text-white">
                  {meta.defaultUser}
                </div>
                <div className="truncate text-[11px] text-slate-400">
                  {meta.shortLabel} · Turno {state.shift.shiftName}
                </div>
              </div>
            </div>
          )}
          <button
            type="button"
            onClick={onLogout}
            title="Cerrar sesión"
            className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-slate-300 hover:bg-red-500/20 hover:text-red-200 transition cursor-pointer ${
              sidebarCollapsed ? 'justify-center px-0' : ''
            }`}
          >
            <LogOut className="h-4 w-4 shrink-0" />
            {!sidebarCollapsed && <span>Cambiar rol / Salir</span>}
          </button>
        </div>
        </aside>
      )}

      {/* Drawer Sidebar (Mobile always, Desktop when sidebar is hidden by default) */}
      {sidebarOpen && (
        <div className={`fixed inset-0 z-50 flex ${hideDesktopSidebar ? '' : 'lg:hidden'}`}>
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="relative z-10 flex w-72 max-w-[82vw] flex-col bg-[#1D2630] text-white shadow-2xl">
            <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
              <div className="flex items-center gap-3">
                <BrandLogo size={36} />
                <div>
                  <div className="font-display text-sm font-extrabold">EL COMAL</div>
                  <div className="text-[11px] text-slate-400">{meta.label}</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-300 hover:bg-white/10 cursor-pointer"
                aria-label="Cerrar menú"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
              {modules.map((item) => {
                const Icon = item.icon;
                const active = activeModule === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSelectModule(item.id);
                      setSidebarOpen(false);
                    }}
                    className={`flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3.5 text-sm font-medium transition cursor-pointer ${
                      active
                        ? 'bg-[#E55A3C] text-white'
                        : 'text-slate-300 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <Icon className="h-5 w-5 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="space-y-2 border-t border-white/10 p-4">
              <PWAInstallButton variant="sidebar" />
              <button
                type="button"
                onClick={onLogout}
                className="flex min-h-[44px] w-full items-center gap-2.5 rounded-xl bg-red-500/15 px-3.5 text-sm font-semibold text-red-200 hover:bg-red-500/25 cursor-pointer"
              >
                <LogOut className="h-4.5 w-4.5" />
                <span>Cerrar sesión</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Unified Institutional Header (#1D3A40 teal matching Images 1, 3, 4) */}
        <header className="sticky top-0 z-30 flex h-14 w-full items-center justify-between gap-2 bg-[#1D3A40] px-3 text-white shadow-sm sm:h-16 sm:px-5 pt-safe">
          {/* Left: Hamburger (mobile or hidden sidebar) + Logo + Active Role */}
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-white/90 hover:bg-white/10 cursor-pointer ${
                hideDesktopSidebar ? '' : 'lg:hidden'
              }`}
              aria-label="Abrir menú"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className={`flex items-center gap-2.5 ${hideDesktopSidebar ? '' : 'lg:hidden'}`}>
              <BrandLogo size={32} />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-display text-sm font-bold tracking-tight text-white whitespace-nowrap sm:text-base lg:hidden">
                  EL COMAL
                </span>
                <span className="hidden font-display text-base font-bold text-white whitespace-nowrap lg:inline">
                  {ALL_NAV_ITEMS[activeModule].label}
                </span>
              </div>
              <div className="truncate text-[11px] text-teal-100/80">
                {meta.shortLabel} · {meta.defaultUser} · Turno {state.shift.shiftName}
              </div>
            </div>
          </div>

          {/* Right: Quick Dashboard/POS switch + Notifications + Install PWA + Logout */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {showQuickDashboardToggle && (
              <button
                type="button"
                onClick={() => onSelectModule('dashboard')}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-white/12 px-2.5 text-xs font-semibold text-white hover:bg-white/20 transition whitespace-nowrap shrink-0 cursor-pointer sm:px-3"
              >
                <LayoutDashboard className="h-4 w-4 shrink-0" />
                <span className="hidden sm:inline">Mi Dashboard</span>
                <span className="sm:hidden">Panel</span>
              </button>
            )}
            {isDashboardView && role !== 'cocina' && (
              <button
                type="button"
                onClick={() => onSelectModule('pos')}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#12B76A] px-2.5 text-xs font-semibold text-white hover:bg-[#0FA25E] transition whitespace-nowrap shrink-0 cursor-pointer sm:px-3"
              >
                <ShoppingCart className="h-4 w-4 shrink-0" />
                <span>POS</span>
              </button>
            )}

            {/* Notifications popover */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((o) => !o);
                  if (!notifOpen && unreadNotifs.length > 0) {
                    markAllNotificationsRead();
                  }
                }}
                className="relative flex h-9 w-9 items-center justify-center rounded-lg text-white/90 hover:bg-white/10 transition cursor-pointer"
                aria-label="Notificaciones"
              >
                <Bell className="h-4.5 w-4.5" />
                {unreadNotifs.length > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#E55A3C] px-1 text-[10px] font-bold text-white tabular-nums">
                    {unreadNotifs.length}
                  </span>
                )}
              </button>
              {notifOpen && (
                <>
                  <div
                    className="fixed inset-0 z-30"
                    onClick={() => setNotifOpen(false)}
                  />
                  <div className="absolute right-0 top-11 z-40 w-80 max-w-[90vw] overflow-hidden rounded-2xl border border-slate-200 bg-white text-[#1D2630] shadow-xl">
                    <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                      <span className="text-sm font-bold">Avisos de Cocina y Barra</span>
                      <button
                        type="button"
                        onClick={() => setNotifOpen(false)}
                        className="text-xs font-medium text-slate-500 hover:text-slate-800 cursor-pointer"
                      >
                        Cerrar
                      </button>
                    </div>
                    <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                      {state.notifications.length === 0 ? (
                        <div className="px-4 py-6 text-center text-xs text-slate-500">
                          Sin avisos pendientes
                        </div>
                      ) : (
                        state.notifications.slice(0, 8).map((n) => (
                          <div key={n.id} className="px-4 py-3 hover:bg-slate-50">
                            <div className="flex items-center justify-between text-xs font-semibold">
                              <span className="text-[#1D3A40]">{n.tableLabel}</span>
                              <span className="text-slate-400">
                                {n.station === 'barra' ? 'Barra' : 'Cocina'}
                              </span>
                            </div>
                            <div className="mt-0.5 text-xs text-slate-600">
                              {n.qty}× {n.itemName} listo para entregar
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>

            <PWAInstallButton variant="header" className="hidden sm:inline-flex" />

            <button
              type="button"
              onClick={onLogout}
              title="Cerrar sesión"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-white/10 px-2.5 text-xs font-semibold text-white hover:bg-red-500/80 transition whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogOut className="h-4 w-4 shrink-0" />
              <span className="hidden md:inline">Salir</span>
            </button>
          </div>
        </header>

        {/* Main Content Viewport (Full Width) */}
        <main className="min-w-0 flex-1 pb-20 lg:pb-0">
          {children}
        </main>
      </div>

      {/* Fixed Bottom Navigation Bar for Mobile & Tablet */}
      <nav
        className="fixed bottom-0 left-0 right-0 z-40 grid h-16 border-t border-slate-200 bg-white/95 backdrop-blur-md lg:hidden pb-safe"
        style={{ gridTemplateColumns: `repeat(${mobileModules.length}, minmax(0, 1fr))` }}
      >
        {mobileModules.map((item) => {
          const Icon = item.icon;
          const active = activeModule === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectModule(item.id)}
              className={`flex min-h-[44px] flex-col items-center justify-center gap-1 transition cursor-pointer ${
                active ? 'text-[#E55A3C]' : 'text-slate-500 hover:text-[#1D3A40]'
              }`}
            >
              <Icon className="h-5 w-5" />
              <span className="text-[11px] font-semibold leading-none truncate max-w-[92%]">
                {item.shortLabel}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
