import React, { useState } from 'react';
import { CategoryId, MenuItem } from '../types/pos';

export const BrandLogo: React.FC<{ size?: number; className?: string }> = ({
  size = 44,
  className = '',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 120 120"
    fill="none"
    className={`shrink-0 ${className}`}
    aria-label="El Comal"
  >
    <circle cx="60" cy="60" r="56" fill="#2A1A14" stroke="#E59A38" strokeWidth="5" />
    <circle cx="60" cy="60" r="47" stroke="#E55A3C" strokeWidth="2.5" strokeDasharray="6 5" />
    <path
      d="M60 22c6 12 16 20 16 34 0 10-7 17-16 17s-16-7-16-17c0-14 10-22 16-34Z"
      fill="#F2B01E"
    />
    <path
      d="M60 34c3.5 7 9.5 12 9.5 21 0 6-4 10.5-9.5 10.5s-9.5-4.5-9.5-10.5c0-9 6-14 9.5-21Z"
      fill="#E55A3C"
    />
    <ellipse cx="60" cy="76" rx="34" ry="8.5" fill="#D95638" />
    <ellipse cx="60" cy="73.5" rx="30" ry="5.5" fill="#3B231B" />
    <path d="M26 75c-4.5 0-7-2.5-7-5s2.5-5 7-5" stroke="#E59A38" strokeWidth="4" strokeLinecap="round" />
    <path d="M94 75c4.5 0 7-2.5 7-5s-2.5-5-7-5" stroke="#E59A38" strokeWidth="4" strokeLinecap="round" />
    <path d="M44 73c0-7 6-12 16-12s16 5 16 12" fill="#F6C95E" stroke="#C98A1A" strokeWidth="1.5" />
    <path d="M49 70c4-3.5 8-4.5 11-4.5s7 1 11 4.5" stroke="#12B76A" strokeWidth="2.5" strokeLinecap="round" />
    <rect x="28" y="88" width="64" height="12" rx="6" fill="#E55A3C" />
    <text
      x="60"
      y="97"
      textAnchor="middle"
      fill="#FFFFFF"
      fontSize="7.5"
      fontWeight="800"
      letterSpacing="1"
      fontFamily="Plus Jakarta Sans, sans-serif"
    >
      EL COMAL
    </text>
  </svg>
);

export const CategoryIllustration: React.FC<{ categoryId: CategoryId; className?: string }> = ({
  categoryId,
  className = 'w-12 h-12',
}) => {
  switch (categoryId) {
    case 'tacos':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className}>
          <path d="M8 42C8 27 19 16 32 16s24 11 24 26H8Z" fill="#F8D26A" stroke="#7A3E10" strokeWidth="2.5" />
          <path d="M14 42c2-9 9-15 18-15s16 6 18 15" fill="#B84426" />
          <circle cx="24" cy="34" r="3.5" fill="#16A34A" />
          <circle cx="34" cy="32" r="3.5" fill="#16A34A" />
          <circle cx="42" cy="35" r="3" fill="#F59E0B" />
          <circle cx="29" cy="37" r="2.2" fill="#FFFFFF" />
          <path d="M14 42C14 31 22 22 32 22s18 9 18 20H14Z" fill="#F5BC42" fillOpacity="0.45" />
          <path d="M6 42h52" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" opacity="0.5" />
        </svg>
      );
    case 'antojitos':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className}>
          <ellipse cx="32" cy="40" rx="24" ry="12" fill="#FFF7E6" stroke="#7A3E10" strokeWidth="2.2" />
          <path d="M14 38L28 20l14 18H14Z" fill="#F6C453" stroke="#7A3E10" strokeWidth="2" />
          <path d="M26 40l12-16 14 16H26Z" fill="#E69E28" stroke="#7A3E10" strokeWidth="2" />
          <circle cx="32" cy="37" r="4" fill="#16A34A" />
          <circle cx="25" cy="35" r="2" fill="#DC2626" />
          <circle cx="39" cy="34" r="2" fill="#FFFFFF" />
        </svg>
      );
    case 'especialidades':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className}>
          <path d="M14 30h36l-4 18H18l-4-18Z" fill="#475569" stroke="#1E293B" strokeWidth="2.5" />
          <path d="M22 48l-2 7h24l-2-7" fill="#334155" />
          <ellipse cx="32" cy="30" rx="18" ry="6" fill="#C62828" stroke="#1E293B" strokeWidth="2" />
          <circle cx="26" cy="28" r="3" fill="#84CC16" />
          <circle cx="35" cy="29" r="2.5" fill="#FDE047" />
          <circle cx="40" cy="27" r="2" fill="#FFFFFF" />
          <path d="M40 24l10-12" stroke="#94A3B8" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );
    case 'bebidas':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className}>
          <rect x="20" y="18" width="24" height="34" rx="5" fill="#FFF7ED" stroke="#0F4C46" strokeWidth="2.5" />
          <path d="M22 30h20v19a3 3 0 0 1-3 3H25a3 3 0 0 1-3-3V30Z" fill="#FCE7C8" />
          <path d="M44 26h4a5 5 0 0 1 5 5v6a5 5 0 0 1-5 5h-4" stroke="#FFF7ED" strokeWidth="3.5" />
          <path d="M36 18l6-9" stroke="#E55A3C" strokeWidth="3" strokeLinecap="round" />
          <rect x="25" y="34" width="6" height="6" rx="1" fill="#FFFFFF" opacity="0.7" />
          <rect x="33" y="39" width="6" height="6" rx="1" fill="#FFFFFF" opacity="0.7" />
        </svg>
      );
    case 'postres':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className}>
          <ellipse cx="32" cy="46" rx="22" ry="7" fill="#FFFFFF" stroke="#5B21B6" strokeWidth="2" />
          <path d="M18 44l4-16h20l4 16H18Z" fill="#FCD34D" stroke="#92400E" strokeWidth="2" />
          <path d="M22 28c0-3 4-4 10-4s10 1 10 4c0 2-3 4-10 4s-10-2-10-4Z" fill="#92400E" />
          <path d="M26 31c0 3-2 5-3 6m15-6c0 4 2 5 3 6" stroke="#92400E" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="32" cy="21" r="3" fill="#DC2626" />
        </svg>
      );
    case 'combos':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className}>
          <rect x="14" y="24" width="16" height="22" rx="2" fill="#EF4444" stroke="#365314" strokeWidth="2" />
          <path d="M18 24v-9m4 9v-11m4 11v-8" stroke="#FACC15" strokeWidth="3" strokeLinecap="round" />
          <rect x="38" y="18" width="14" height="28" rx="3" fill="#F8FAFC" stroke="#365314" strokeWidth="2" />
          <path d="M45 18l4-8" stroke="#EF4444" strokeWidth="2.5" strokeLinecap="round" />
          <rect x="26" y="34" width="22" height="14" rx="7" fill="#F59E0B" stroke="#365314" strokeWidth="2" />
          <path d="M26 41h22" stroke="#78350F" strokeWidth="3" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className}>
          <circle cx="32" cy="34" r="18" fill="#E2E8F0" stroke="#334155" strokeWidth="2.5" />
          <circle cx="32" cy="34" r="12" fill="#16A34A" />
          <circle cx="28" cy="31" r="2.5" fill="#DC2626" />
          <circle cx="36" cy="36" r="2.2" fill="#FDE047" />
        </svg>
      );
  }
};

const ICON_CARD_THEME: Record<string, { bg: string; accent: string; secondary: string; label: string }> = {
  horchata: { bg: 'from-[#F5EDE1] to-[#E6D6BE]', accent: '#8B5E34', secondary: '#FFFFFF', label: 'Bebida fría 1L' },
  jamaica: { bg: 'from-[#6B1227] to-[#9D174D]', accent: '#FCE7F3', secondary: '#FB7185', label: 'Flor natural 1L' },
  refresco: { bg: 'from-[#2A1B18] to-[#5C2318]', accent: '#FDBA74', secondary: '#EF4444', label: 'Vidrio 355ml' },
  cerveza: { bg: 'from-[#78350F] to-[#B45309]', accent: '#FDE68A', secondary: '#FFFFFF', label: 'Helada 355ml' },
  flan: { bg: 'from-[#FEF3C7] to-[#FDE68A]', accent: '#92400E', secondary: '#D97706', label: 'Postre casero' },
  churros: { bg: 'from-[#FFEDD5] to-[#FED7AA]', accent: '#9A3412', secondary: '#C2410C', label: 'Con cajeta' },
  combo: { bg: 'from-[#ECFCCB] to-[#D9F99D]', accent: '#3F6212', secondary: '#65A30D', label: 'Paquete ahorro' },
  guacamole: { bg: 'from-[#DCFCE7] to-[#BBF7D0]', accent: '#166534', secondary: '#84CC16', label: 'Al momento' },
  queso: { bg: 'from-[#FEF9C3] to-[#FDE047]', accent: '#854D0E', secondary: '#FFFFFF', label: 'Extra fundido' },
  salsa: { bg: 'from-[#FEE2E2] to-[#FECACA]', accent: '#991B1B', secondary: '#DC2626', label: 'Molcajete' },
  sope: { bg: 'from-[#FEF3C7] to-[#FCD34D]', accent: '#92400E', secondary: '#B45309', label: 'Hecho a mano' },
  chilaquiles: { bg: 'from-[#FEE2E2] to-[#FCA5A5]', accent: '#7F1D1D', secondary: '#16A34A', label: 'Recién hechos' },
  default: { bg: 'from-[#E2E8F0] to-[#CBD5E1]', accent: '#1D3A40', secondary: '#E55A3C', label: 'Especialidad' },
};

const IllustratedDishArt: React.FC<{ iconKey: string; accent: string; secondary: string }> = ({
  iconKey,
  accent,
  secondary,
}) => {
  if (iconKey === 'horchata' || iconKey === 'jamaica') {
    const liquid = iconKey === 'horchata' ? '#F8F2E7' : '#BE123C';
    return (
      <svg viewBox="0 0 120 90" className="h-20 w-24 drop-shadow-sm">
        <path d="M40 16h40l-5 62H45L40 16Z" fill={secondary} fillOpacity="0.25" stroke={accent} strokeWidth="2.5" />
        <path d="M42.5 28h35l-4 48h-27l-4-48Z" fill={liquid} />
        <rect x="49" y="34" width="10" height="10" rx="2" fill="#FFFFFF" fillOpacity="0.65" />
        <rect x="61" y="42" width="10" height="10" rx="2" fill="#FFFFFF" fillOpacity="0.55" />
        <path d="M68 16l10-10" stroke={iconKey === 'horchata' ? '#92400E' : '#F43F5E'} strokeWidth="3.5" strokeLinecap="round" />
      </svg>
    );
  }
  if (iconKey === 'refresco' || iconKey === 'cerveza') {
    return (
      <svg viewBox="0 0 120 90" className="h-20 w-24 drop-shadow-sm">
        <path d="M53 10h14v18l10 14v36a6 6 0 0 1-6 6H49a6 6 0 0 1-6-6V42l10-14V10Z" fill={iconKey === 'cerveza' ? '#D97706' : '#3B1810'} stroke={accent} strokeWidth="2.5" />
        <rect x="45" y="48" width="30" height="18" rx="3" fill={secondary} />
        <rect x="51" y="8" width="18" height="4" rx="2" fill={accent} />
      </svg>
    );
  }
  if (iconKey === 'flan') {
    return (
      <svg viewBox="0 0 120 90" className="h-20 w-28 drop-shadow-sm">
        <ellipse cx="60" cy="68" rx="44" ry="12" fill="#FFFFFF" stroke="#D97706" strokeWidth="2" />
        <path d="M34 65l8-32h36l8 32H34Z" fill="#FBBF24" stroke="#92400E" strokeWidth="2" />
        <ellipse cx="60" cy="33" rx="18" ry="6" fill="#78350F" />
        <path d="M44 37c0 6-3 10-5 12m32-12c0 6 3 9 5 11" stroke="#92400E" strokeWidth="3" strokeLinecap="round" />
      </svg>
    );
  }
  if (iconKey === 'churros') {
    return (
      <svg viewBox="0 0 120 90" className="h-20 w-28 drop-shadow-sm">
        <ellipse cx="60" cy="68" rx="42" ry="11" fill="#FFFFFF" stroke="#C2410C" strokeWidth="2" />
        <rect x="26" y="44" width="66" height="10" rx="5" transform="rotate(-14 26 44)" fill="#D97706" stroke="#92400E" strokeWidth="2" />
        <rect x="30" y="54" width="62" height="10" rx="5" transform="rotate(-5 30 54)" fill="#F59E0B" stroke="#92400E" strokeWidth="2" />
        <circle cx="88" cy="54" r="10" fill="#78350F" stroke="#FDE68A" strokeWidth="2" />
      </svg>
    );
  }
  if (iconKey === 'guacamole' || iconKey === 'salsa') {
    return (
      <svg viewBox="0 0 120 90" className="h-20 w-28 drop-shadow-sm">
        <path d="M26 42h68l-8 28H34l-8-28Z" fill="#334155" stroke="#1E293B" strokeWidth="2.5" />
        <ellipse cx="60" cy="42" rx="34" ry="11" fill={iconKey === 'guacamole' ? '#65A30D' : '#DC2626'} />
        <circle cx="48" cy="40" r="3" fill="#FFFFFF" opacity="0.8" />
        <circle cx="64" cy="43" r="3.5" fill={iconKey === 'guacamole' ? '#EF4444' : '#FDE047'} />
        <path d="M74 36l16-18 6 20-22-2Z" fill="#FCD34D" stroke="#92400E" strokeWidth="2" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 120 90" className="h-20 w-28 drop-shadow-sm">
      <ellipse cx="60" cy="64" rx="42" ry="13" fill="#FFFFFF" stroke={accent} strokeWidth="2" />
      <path d="M32 60c0-18 12-30 28-30s28 12 28 30H32Z" fill={secondary} fillOpacity="0.85" stroke={accent} strokeWidth="2" />
      <circle cx="50" cy="48" r="4" fill="#FFFFFF" fillOpacity="0.8" />
      <circle cx="64" cy="44" r="4" fill="#FACC15" />
      <circle cx="72" cy="52" r="3.5" fill="#EF4444" />
    </svg>
  );
};

export const ProductMedia: React.FC<{ item: MenuItem; className?: string }> = ({
  item,
  className = 'h-32 w-full',
}) => {
  const [imgError, setImgError] = useState(false);

  if (item.image && !imgError) {
    return (
      <div className={`relative overflow-hidden bg-slate-100 ${className}`}>
        <img
          src={item.image}
          alt={item.name}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgError(true)}
          className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  const theme = ICON_CARD_THEME[item.iconKey || 'default'] || ICON_CARD_THEME.default;
  return (
    <div
      className={`relative flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br ${theme.bg} ${className}`}
    >
      <IllustratedDishArt
        iconKey={item.iconKey || 'default'}
        accent={theme.accent}
        secondary={theme.secondary}
      />
      <span
        className="mt-0.5 text-[10px] font-semibold tracking-wide opacity-80"
        style={{ color: theme.accent }}
      >
        {theme.label}
      </span>
    </div>
  );
};
