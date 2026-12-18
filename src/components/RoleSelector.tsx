import React from 'react';
import { ShieldCheck, UtensilsCrossed, Flame, Wallet } from 'lucide-react';
import { UserRole } from '../types/pos';
import { BrandLogo } from './BrandAssets';
import { PWAInstallButton } from './PWAInstallButton';

interface RoleSelectorProps {
  onSelectRole: (role: UserRole) => void;
}

const ROLES: Array<{
  id: UserRole;
  title: string;
  color: string;
  icon: React.FC<{ className?: string }>;
}> = [
  { id: 'admin', title: 'Administrador / Dueño', color: '#E55A3C', icon: ShieldCheck },
  { id: 'mesero', title: 'Mesero', color: '#1BB2A4', icon: UtensilsCrossed },
  { id: 'cocina', title: 'Cocina / Barra', color: '#F2B01E', icon: Flame },
  { id: 'cajero', title: 'Cajero / Mostrador', color: '#12B76A', icon: Wallet },
];

export const RoleSelector: React.FC<RoleSelectorProps> = ({ onSelectRole }) => {
  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center bg-[#F4F6F8] px-4 py-10 sm:px-8">
      <div className="flex w-full max-w-5xl flex-col items-center">
        {/* Restaurant Logo & Name Only (No header, no descriptions) */}
        <div className="mb-10 flex flex-col items-center gap-3">
          <BrandLogo size={96} />
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#1D3A40] sm:text-4xl">
            EL COMAL
          </h1>
        </div>

        {/* 2 Columns Mobile / 4 Columns Desktop Role Cards Grid */}
        <div className="grid w-full grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
          {ROLES.map((role) => {
            const Icon = role.icon;
            return (
              <button
                key={role.id}
                type="button"
                onClick={() => onSelectRole(role.id)}
                className="group flex min-h-[172px] flex-col items-center justify-center gap-4 rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-xs transition-all duration-150 hover:-translate-y-0.5 hover:border-[#1D3A40]/30 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E55A3C] active:scale-[0.98] cursor-pointer sm:min-h-[200px]"
              >
                <div
                  className="flex h-16 w-16 items-center justify-center rounded-2xl text-white transition-transform duration-150 group-hover:scale-105 sm:h-20 sm:w-20"
                  style={{ backgroundColor: role.color }}
                >
                  <Icon className="h-8 w-8 sm:h-10 sm:w-10" />
                </div>
                <span className="font-display text-base font-bold leading-snug text-[#1D2630] sm:text-lg">
                  {role.title}
                </span>
              </button>
            );
          })}
        </div>

        {/* Subtle optional install link at bottom (keeps selector ultra-clean) */}
        <div className="mt-10">
          <PWAInstallButton variant="subtle" />
        </div>
      </div>
    </main>
  );
};
