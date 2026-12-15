import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, X, AlertTriangle } from 'lucide-react';
import { inventoryApi } from '../../api/inventoryApi';
import { useToast } from '../../context/ToastContext';

export default function AdminInventoryPage() {
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ name: '', unit: 'kg', currentStock: '', reorderLevel: '', costPerUnit: '' });

  const { data: ingredients = [], isLoading } = useQuery({
    queryKey: ['ingredients'],
    queryFn: inventoryApi.listIngredients,
  });

  const createMutation = useMutation({
    mutationFn: (payload) => inventoryApi.createIngredient(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ingredients'] });
      setModalOpen(false);
      setForm({ name: '', unit: 'kg', currentStock: '', reorderLevel: '', costPerUnit: '' });
      showToast('Ingredient added');
    },
    onError: (err) => showToast(err.message, 'error'),
  });

  const adjustMutation = useMutation({
    mutationFn: ({ id, type, quantityDelta, reason }) => inventoryApi.adjustStock(id, { type, quantityDelta, reason }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ingredients'] });
      showToast('Stock updated');
    },
    onError: (err) => showToast(err.message, 'error'),
  });

  const handleQuickAdjust = (ing, type) => {
    const qty = window.prompt(`Enter ${type} quantity (${ing.unit}) for ${ing.name}:`);
    if (!qty || isNaN(Number(qty))) return;
    adjustMutation.mutate({ id: ing.id, type, quantityDelta: Number(qty), reason: `${type} via Admin` });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Inventory</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Monitor ingredient stock levels and low-stock alerts</p>
        </div>
        <button onClick={() => setModalOpen(true)} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold">
          <Plus className="w-4 h-4" /> Add Ingredient
        </button>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
        <table className="w-full text-sm text-left">
          <thead className="text-xs uppercase text-slate-500 bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800">
            <tr>
              <th className="py-3 px-4">Ingredient</th>
              <th className="py-3 px-4">Current Stock</th>
              <th className="py-3 px-4">Reorder Level</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {isLoading && <tr><td colSpan={5} className="py-6 text-center text-slate-400">Loading...</td></tr>}
            {ingredients.map((i) => (
              <tr key={i.id}>
                <td className="py-3 px-4 font-semibold">{i.name}</td>
                <td className="py-3 px-4">{i.currentStock} {i.unit}</td>
                <td className="py-3 px-4">{i.reorderLevel} {i.unit}</td>
                <td className="py-3 px-4">
                  {i.lowStock ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-100 text-rose-700">
                      <AlertTriangle className="w-3 h-3" /> Low Stock
                    </span>
                  ) : (
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700">Healthy</span>
                  )}
                </td>
                <td className="py-3 px-4 text-right space-x-2">
                  <button onClick={() => handleQuickAdjust(i, 'RESTOCK')} className="px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-600 text-xs font-semibold">+ Restock</button>
                  <button onClick={() => handleQuickAdjust(i, 'WASTAGE')} className="px-2.5 py-1 rounded-lg bg-rose-500/10 text-rose-600 text-xs font-semibold">- Wastage</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4" onClick={() => setModalOpen(false)}>
          <form onSubmit={(e) => { e.preventDefault(); createMutation.mutate({ ...form, currentStock: Number(form.currentStock), reorderLevel: Number(form.reorderLevel), costPerUnit: Number(form.costPerUnit || 0) }); }} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-bold">Add Ingredient</h2>
              <button type="button" onClick={() => setModalOpen(false)}><X className="w-5 h-5" /></button>
            </div>
            <input required placeholder="Ingredient Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm" />
            <div className="grid grid-cols-2 gap-3">
              <input required placeholder="Unit (kg, L, pcs)" value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm" />
              <input required type="number" step="0.001" placeholder="Initial Stock" value={form.currentStock} onChange={(e) => setForm({ ...form, currentStock: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input required type="number" step="0.001" placeholder="Reorder Level" value={form.reorderLevel} onChange={(e) => setForm({ ...form, reorderLevel: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm" />
              <input type="number" step="0.01" placeholder="Cost / Unit" value={form.costPerUnit} onChange={(e) => setForm({ ...form, costPerUnit: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm" />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl border text-sm">Cancel</button>
              <button type="submit" className="px-4 py-2 rounded-xl bg-orange-500 text-white text-sm font-semibold">Save</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
