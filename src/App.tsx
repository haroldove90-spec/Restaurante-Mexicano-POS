import React, { useState } from 'react';
import { CheckCircle2, Info, AlertTriangle } from 'lucide-react';
import { AppModule, UserRole } from './types/pos';
import { POSProvider, usePOS } from './context/POSContext';
import { RoleSelector } from './components/RoleSelector';
import { AppShell } from './components/AppShell';
import { POSModule } from './components/POSModule';
import { DashboardModule } from './components/DashboardModule';
import { TablesModule } from './components/TablesModule';
import { KitchenModule } from './components/KitchenModule';
import { CobroModule, CajaModule } from './components/CashierModule';
import { MenuAdminModule } from './components/MenuAdminModule';
import { InventoryModule } from './components/InventoryModule';
import { StaffModule, ReportsModule } from './components/StaffAndReportsModule';
import { OfflineIndicator } from './components/OfflineIndicator';

const ROLE_DEFAULT_MODULE: Record<UserRole, AppModule> = {
  admin: 'pos',
  mesero: 'pos',
  cocina: 'cocina',
  cajero: 'pos',
};

const ToastStack: React.FC = () => {
  const { toasts } = usePOS();
  if (toasts.length === 0) return null;
  return (
    <div className="pointer-events-none fixed right-4 top-18 z-50 flex flex-col gap-2 max-w-[90vw]">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold text-white shadow-lg ${
            t.type === 'warning'
              ? 'bg-amber-600'
              : t.type === 'info'
                ? 'bg-[#1D3A40]'
                : 'bg-[#12B76A]'
          }`}
        >
          {t.type === 'warning' ? (
            <AlertTriangle className="h-4 w-4 shrink-0" />
          ) : t.type === 'info' ? (
            <Info className="h-4 w-4 shrink-0" />
          ) : (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          )}
          <span>{t.message}</span>
        </div>
      ))}
    </div>
  );
};

const AppContent: React.FC = () => {
  const [role, setRole] = useState<UserRole | null>(() => {
    const saved = sessionStorage.getItem('el_comal_active_role');
    if (saved === 'admin' || saved === 'mesero' || saved === 'cocina' || saved === 'cajero') {
      return saved;
    }
    return null;
  });
  const [activeModule, setActiveModule] = useState<AppModule>('pos');
  const [selectedTableId, setSelectedTableId] = useState<string | undefined>('t-14');

  const handleSelectRole = (nextRole: UserRole) => {
    setRole(nextRole);
    setActiveModule(ROLE_DEFAULT_MODULE[nextRole]);
    sessionStorage.setItem('el_comal_active_role', nextRole);
  };

  const handleLogout = () => {
    setRole(null);
    sessionStorage.removeItem('el_comal_active_role');
  };

  const handleOpenTableInPOS = (tableId: string) => {
    setSelectedTableId(tableId);
  };

  if (!role) {
    return (
      <>
        <RoleSelector onSelectRole={handleSelectRole} />
        <OfflineIndicator />
      </>
    );
  }

  return (
    <>
      <AppShell
        role={role}
        activeModule={activeModule}
        onSelectModule={setActiveModule}
        onLogout={handleLogout}
      >
        {activeModule === 'pos' && (
          <POSModule
            role={role}
            selectedTableId={selectedTableId}
            onSelectModule={setActiveModule}
            onTableChange={setSelectedTableId}
          />
        )}
        {activeModule === 'dashboard' && (
          <DashboardModule
            role={role}
            onSelectModule={setActiveModule}
            onOpenTableInPOS={handleOpenTableInPOS}
          />
        )}
        {activeModule === 'mesas' && (
          <TablesModule
            role={role}
            onSelectModule={setActiveModule}
            onOpenTableInPOS={handleOpenTableInPOS}
          />
        )}
        {activeModule === 'cocina' && <KitchenModule />}
        {activeModule === 'cobro' && <CobroModule role={role} />}
        {activeModule === 'caja' && <CajaModule role={role} />}
        {activeModule === 'menu' && <MenuAdminModule role={role} />}
        {activeModule === 'inventario' && <InventoryModule />}
        {activeModule === 'personal' && <StaffModule />}
        {activeModule === 'reportes' && <ReportsModule />}
      </AppShell>
      <ToastStack />
      <OfflineIndicator />
    </>
  );
};

export default function App() {
  return (
    <POSProvider>
      <AppContent />
    </POSProvider>
  );
}
