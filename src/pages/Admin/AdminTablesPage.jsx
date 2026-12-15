import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Edit2, Trash2, X } from 'lucide-react';
import { tableApi } from '../../api/tableApi';
import { useToast } from '../../context/ToastContext';
import StatusBadge from '../../components/StatusBadge';

export default function AdminTablesPage() {
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ tableNumber: '', capacity: 4, location: '' });

  const { data: tables = [], isLoading } = useQuery({
    queryKey: ['tables'],
    queryFn: () => tableApi.list(false),
  });

  const saveMutation = useMutation({
    mutationFn: (payload) => (editing ? tableApi.update(editing.id, payload) : tableApi.create(payload)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tables'] });
      setModalOpen(false);
      showToast(editing ? 'Table updated' : 'Table created');
    },
    onError: (err) => showToast(err.message, 'error'),
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }) => tableApi.updateStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tables'] });
      showToast('Table status updated');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => tableApi.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tables'] });
      showToast('Table removed');
    },
    onError: (err) => showToast(err.message, 'error'),
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Table Management</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Configure dining tables, seating capacity, and availability</p>
        </div>
        <button
          onClick={() => { setEditing(null); setForm({ tableNumber: '', capacity: 4, location: '' }); setModalOpen(true); }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold"
        >
          <Plus className="w-4 h-4" /> Add Table
        </button>
      </div>

      {isLoading && <p className="text-sm text-slate-400">Loading tables...</p>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {tables.map((t) => (
          <div key={t.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold">Table {t.tableNumber}</h3>
              <StatusBadge status={t.status} />
            </div>
            <p className="text-xs text-slate-500">Capacity: {t.capacity} • {t.location || 'Main Dining'}</p>
            <select
              value={t.status}
              onChange={(e) => statusMutation.mutate({ id: t.id, status: e.target.value })}
              className="w-full px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-medium"
            >
              <option value="AVAILABLE">AVAILABLE</option>
              <option value="OCCUPIED">OCCUPIED</option>
              <option value="RESERVED">RESERVED</option>
            </select>
            <div className="flex gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                onClick={() => { setEditing(t); setForm({ tableNumber: t.tableNumber, capacity: t.capacity, location: t.location || '' }); setModalOpen(true); }}
                className="flex-1 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium flex items-center justify-center gap-1"
              >
                <Edit2 className="w-3.5 h-3.5" /> Edit
              </button>
              <button
                onClick={() => { if (window.confirm(`Remove Table ${t.tableNumber}?`)) deleteMutation.mutate(t.id); }}
                className="px-3 py-1.5 rounded-lg bg-rose-50 dark:bg-rose-950/50 text-rose-600 text-xs"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4" onClick={() => setModalOpen(false)}>
          <form onSubmit={(e) => { e.preventDefault(); saveMutation.mutate({ ...form, capacity: Number(form.capacity) }); }} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-bold">{editing ? 'Edit Table' : 'Add Table'}</h2>
              <button type="button" onClick={() => setModalOpen(false)}><X className="w-5 h-5" /></button>
            </div>
            <input required placeholder="Table Number (e.g. T-7)" value={form.tableNumber} onChange={(e) => setForm({ ...form, tableNumber: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm" />
            <input required type="number" min={1} placeholder="Capacity" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm" />
            <input placeholder="Location / Zone (e.g. Patio)" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm" />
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
