import React, { useMemo, useState } from 'react';
import { Plus, Pencil, Trash2, X, Search } from 'lucide-react';
import { CategoryId, MenuItem, Station, UserRole } from '../types/pos';
import { CATEGORIES, formatMXN } from '../data/seedData';
import { usePOS } from '../context/POSContext';
import { ProductMedia } from './BrandAssets';

export const MenuAdminModule: React.FC<{ role: UserRole }> = ({ role }) => {
  const { state, saveMenuItem, deleteMenuItem, toggleMenuAvailability } = usePOS();
  const [catFilter, setCatFilter] = useState<'all' | CategoryId>('all');
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<MenuItem | null>(null);
  const isAdmin = role === 'admin';

  const items = useMemo(
    () =>
      state.menu.filter((m) => {
        if (catFilter !== 'all' && m.categoryId !== catFilter) return false;
        if (search.trim() && !m.name.toLowerCase().includes(search.toLowerCase())) return false;
        return true;
      }),
    [state.menu, catFilter, search]
  );

  const openNew = () => {
    setEditing({
      id: `item-${Date.now()}`,
      name: '',
      categoryId: 'tacos',
      price: 50,
      station: 'cocina',
      available: true,
      iconKey: 'default',
      description: '',
    });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.name.trim() || editing.price < 0) return;
    saveMenuItem({ ...editing, name: editing.name.trim() });
    setEditing(null);
  };

  return (
    <div className="w-full space-y-5 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[#1D2630]">
            {isAdmin ? 'Menú & Precios' : 'Disponibilidad del Menú'}
          </h1>
          <p className="mt-0.5 text-xs text-slate-500">
            {state.menu.length} productos registrados · {state.menu.filter((m) => m.available).length} disponibles
          </p>
        </div>
        {isAdmin && (
          <button
            type="button"
            onClick={openNew}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#E55A3C] px-4 text-xs font-bold text-white hover:bg-[#CF492D] transition cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Nuevo Platillo / Extra</span>
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            placeholder="Buscar platillo, bebida o combo..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-sm outline-none focus:border-[#1D3A40]"
          />
        </div>
        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value as 'all' | CategoryId)}
          className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-[#1D3A40]"
        >
          <option value="all">Todas las categorías</option>
          {CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {/* Table / Cards */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-[#F8FAFC] text-[11px] font-bold text-slate-500 uppercase">
                <th className="px-4 py-3">Platillo / Producto</th>
                <th className="px-4 py-3">Categoría</th>
                <th className="px-4 py-3">Estación</th>
                <th className="px-4 py-3 text-right">Precio</th>
                <th className="px-4 py-3 text-center">Estado</th>
                {isAdmin && <th className="px-4 py-3 text-right">Acciones</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((item) => {
                const cat = CATEGORIES.find((c) => c.id === item.categoryId);
                return (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="px-4 py-2.5">
                      <div className="flex items-center gap-3">
                        <ProductMedia
                          item={item}
                          className="h-11 w-14 shrink-0 rounded-lg"
                        />
                        <div className="min-w-0">
                          <div className="font-bold text-[#1D2630] truncate">
                            {item.name}
                          </div>
                          {item.description && (
                            <div className="text-xs text-slate-400 truncate max-w-[260px]">
                              {item.description}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-2.5 text-xs font-semibold text-slate-600">
                      {cat?.name || item.categoryId}
                    </td>
                    <td className="px-4 py-2.5 text-xs capitalize text-slate-600">
                      {item.station}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono font-bold text-[#1D2630] tabular-nums">
                      {formatMXN(item.price)}
                    </td>
                    <td className="px-4 py-2.5 text-center">
                      <button
                        type="button"
                        onClick={() => toggleMenuAvailability(item.id)}
                        className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition cursor-pointer ${
                          item.available
                            ? 'bg-[#EBFBF2] text-[#0F8B4F] hover:bg-[#d5f6e3]'
                            : 'bg-red-50 text-red-600 hover:bg-red-100'
                        }`}
                      >
                        {item.available ? 'Disponible' : 'Agotado'}
                      </button>
                    </td>
                    {isAdmin && (
                      <td className="px-4 py-2.5 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setEditing(item)}
                            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-[#1D3A40] cursor-pointer"
                            aria-label="Editar"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteMenuItem(item.id)}
                            className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                            aria-label="Eliminar"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {editing && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          onClick={() => setEditing(null)}
        >
          <form
            onSubmit={handleSave}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md space-y-4 rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[#1D2630]">
                {state.menu.some((m) => m.id === editing.id) ? 'Editar Platillo' : 'Nuevo Platillo'}
              </h2>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Nombre</label>
              <input
                required
                type="text"
                value={editing.name}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                placeholder="Ej. Tacos de Suadero (Orden x3)"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#1D3A40]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Categoría</label>
                <select
                  value={editing.categoryId}
                  onChange={(e) =>
                    setEditing({ ...editing, categoryId: e.target.value as CategoryId })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Precio (MXN)</label>
                <input
                  required
                  type="number"
                  min="0"
                  step="0.5"
                  value={editing.price}
                  onChange={(e) =>
                    setEditing({ ...editing, price: parseFloat(e.target.value) || 0 })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 font-mono text-sm font-bold outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Estación</label>
                <select
                  value={editing.station}
                  onChange={(e) =>
                    setEditing({ ...editing, station: e.target.value as Station })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none"
                >
                  <option value="cocina">Cocina</option>
                  <option value="barra">Barra</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Estilo Visual</label>
                <select
                  value={editing.iconKey || 'default'}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      iconKey: e.target.value as MenuItem['iconKey'],
                    })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none"
                >
                  <option value="default">Taco / Platillo</option>
                  <option value="sope">Sope / Antojito</option>
                  <option value="chilaquiles">Chilaquiles</option>
                  <option value="horchata">Agua de Horchata</option>
                  <option value="jamaica">Agua de Jamaica</option>
                  <option value="refresco">Refresco</option>
                  <option value="cerveza">Cerveza</option>
                  <option value="flan">Flan</option>
                  <option value="churros">Churros</option>
                  <option value="combo">Combo</option>
                  <option value="guacamole">Guacamole</option>
                  <option value="salsa">Salsa</option>
                  <option value="queso">Queso</option>
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Descripción corta
              </label>
              <textarea
                rows={2}
                value={editing.description || ''}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                className="w-full rounded-xl border border-slate-300 p-2.5 text-sm outline-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="rounded-xl bg-[#E55A3C] px-5 py-2 text-xs font-bold text-white hover:bg-[#CF492D] cursor-pointer"
              >
                Guardar Platillo
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
