import React, { useState } from 'react';
import { Plus, Minus, AlertTriangle, PackagePlus, X } from 'lucide-react';
import { InventoryItem } from '../types/pos';
import { usePOS } from '../context/POSContext';

export const InventoryModule: React.FC = () => {
  const { state, adjustInventory, saveInventoryItem } = usePOS();
  const [editing, setEditing] = useState<InventoryItem | null>(null);

  const lowStockCount = state.inventory.filter((i) => i.stock <= i.minStock).length;

  const openNew = () => {
    setEditing({
      id: `inv-${Date.now()}`,
      name: '',
      unit: 'kg',
      stock: 5,
      minStock: 2,
      category: 'Básicos',
      costPerUnit: 40,
    });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.name.trim()) return;
    saveInventoryItem({ ...editing, name: editing.name.trim() });
    setEditing(null);
  };

  return (
    <div className="w-full space-y-5 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[#1D2630]">
            Inventario / Control de Insumos
          </h1>
          <p className="mt-0.5 text-xs text-slate-500">
            Descuento automático al enviar comandas · {lowStockCount} alertas de reabastecimiento
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#1D3A40] px-4 text-xs font-bold text-white hover:bg-[#142B30] cursor-pointer"
        >
          <PackagePlus className="h-4 w-4" />
          <span>Nuevo Insumo</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {state.inventory.map((item) => {
          const isLow = item.stock <= item.minStock;
          const pct = Math.min(100, Math.round((item.stock / Math.max(1, item.minStock * 2.5)) * 100));
          return (
            <div
              key={item.id}
              className={`rounded-2xl border p-4 shadow-xs ${
                isLow ? 'border-amber-300 bg-amber-50/60' : 'border-slate-200 bg-white'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[11px] font-semibold text-slate-500">
                    {item.category}
                  </div>
                  <h3 className="font-display text-base font-bold text-[#1D2630]">
                    {item.name}
                  </h3>
                </div>
                {isLow && (
                  <AlertTriangle className="h-5 w-5 shrink-0 text-amber-600" />
                )}
              </div>

              <div className="mt-3 flex items-baseline justify-between">
                <span
                  className={`font-mono text-2xl font-extrabold tabular-nums ${
                    isLow ? 'text-amber-700' : 'text-[#1D3A40]'
                  }`}
                >
                  {item.stock}
                  <span className="ml-1 text-xs font-semibold text-slate-500">
                    {item.unit}
                  </span>
                </span>
                <span className="text-[11px] text-slate-500 tabular-nums">
                  Mín: {item.minStock} {item.unit}
                </span>
              </div>

              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200/70">
                <div
                  className={`h-full rounded-full transition-all ${
                    isLow ? 'bg-amber-500' : 'bg-[#12B76A]'
                  }`}
                  style={{ width: `${pct}%` }}
                />
              </div>

              <div className="mt-4 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => adjustInventory(item.id, item.unit === 'kg' || item.unit === 'L' ? -0.5 : -1)}
                  className="flex h-9 flex-1 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 cursor-pointer"
                  aria-label="Restar stock"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => adjustInventory(item.id, item.unit === 'kg' || item.unit === 'L' ? 1 : 5)}
                  className="flex h-9 flex-1 items-center justify-center gap-1 rounded-xl bg-[#1D3A40] text-xs font-bold text-white hover:bg-[#142B30] cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  <span>{item.unit === 'kg' || item.unit === 'L' ? '1' : '5'}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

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
                Nuevo Insumo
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
                placeholder="Ej. Cebolla blanca"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Categoría</label>
                <select
                  value={editing.category}
                  onChange={(e) =>
                    setEditing({ ...editing, category: e.target.value as InventoryItem['category'] })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="Proteínas">Proteínas</option>
                  <option value="Básicos">Básicos</option>
                  <option value="Bebidas">Bebidas</option>
                  <option value="Verduras">Verduras</option>
                  <option value="Lácteos">Lácteos</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Unidad</label>
                <input
                  required
                  type="text"
                  value={editing.unit}
                  onChange={(e) => setEditing({ ...editing, unit: e.target.value })}
                  placeholder="kg, L, pzas"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Stock actual</label>
                <input
                  type="number"
                  min="0"
                  step="0.1"
                  value={editing.stock}
                  onChange={(e) => setEditing({ ...editing, stock: parseFloat(e.target.value) || 0 })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 font-mono text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Stock mínimo</label>
                <input
                  type="number"
                  min="0"
                  step="0.1"
                  value={editing.minStock}
                  onChange={(e) => setEditing({ ...editing, minStock: parseFloat(e.target.value) || 0 })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 font-mono text-sm"
                />
              </div>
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
                className="rounded-xl bg-[#1D3A40] px-5 py-2 text-xs font-bold text-white cursor-pointer"
              >
                Guardar
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
