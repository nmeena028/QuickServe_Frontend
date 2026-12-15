import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, X } from 'lucide-react';
import { reservationApi } from '../../api/reservationApi';
import { tableApi } from '../../api/tableApi';
import { useToast } from '../../context/ToastContext';
import StatusBadge from '../../components/StatusBadge';

export default function AdminReservationsPage() {
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ tableId: '', customerName: '', customerPhone: '', guestCount: 2, reservationTime: '', durationMinutes: 90, notes: '' });

  const { data: tables = [] } = useQuery({ queryKey: ['tables'], queryFn: () => tableApi.list(true) });
  const { data, isLoading } = useQuery({ queryKey: ['reservations'], queryFn: () => reservationApi.list({ page: 0, size: 30 }) });

  const createMutation = useMutation({
    mutationFn: (payload) => reservationApi.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reservations'] });
      setModalOpen(false);
      showToast('Reservation confirmed');
    },
    onError: (err) => showToast(err.message, 'error'),
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }) => reservationApi.updateStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reservations'] });
      showToast('Reservation updated');
    },
    onError: (err) => showToast(err.message, 'error'),
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Reservations</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Manage table bookings with automatic conflict detection</p>
        </div>
        <button onClick={() => setModalOpen(true)} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold">
          <Plus className="w-4 h-4" /> New Reservation
        </button>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
        <table className="w-full text-sm text-left">
          <thead className="text-xs uppercase text-slate-500 bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800">
            <tr>
              <th className="py-3 px-4">Customer</th>
              <th className="py-3 px-4">Table</th>
              <th className="py-3 px-4">Guests</th>
              <th className="py-3 px-4">Date & Time</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {isLoading && <tr><td colSpan={6} className="py-6 text-center text-slate-400">Loading...</td></tr>}
            {(data?.content || []).map((r) => (
              <tr key={r.id}>
                <td className="py-3 px-4">
                  <div className="font-semibold">{r.customerName}</div>
                  <div className="text-xs text-slate-500">{r.customerPhone}</div>
                </td>
                <td className="py-3 px-4">Table {r.tableNumber}</td>
                <td className="py-3 px-4">{r.guestCount}</td>
                <td className="py-3 px-4">{new Date(r.reservationTime).toLocaleString()}</td>
                <td className="py-3 px-4"><StatusBadge status={r.status} /></td>
                <td className="py-3 px-4 text-right space-x-2">
                  {r.status === 'CONFIRMED' && (
                    <>
                      <button onClick={() => statusMutation.mutate({ id: r.id, status: 'SEATED' })} className="px-2.5 py-1 rounded-lg bg-emerald-500 text-white text-xs font-semibold">Seat</button>
                      <button onClick={() => statusMutation.mutate({ id: r.id, status: 'CANCELLED' })} className="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-600 text-xs font-semibold">Cancel</button>
                    </>
                  )}
                </td>
              </tr>
            ))}
            {!isLoading && !data?.content?.length && (
              <tr><td colSpan={6} className="py-6 text-center text-slate-400">No reservations found.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4" onClick={() => setModalOpen(false)}>
          <form onSubmit={(e) => { e.preventDefault(); createMutation.mutate({ ...form, tableId: Number(form.tableId), guestCount: Number(form.guestCount), durationMinutes: Number(form.durationMinutes) }); }} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-bold">New Reservation</h2>
              <button type="button" onClick={() => setModalOpen(false)}><X className="w-5 h-5" /></button>
            </div>
            <select required value={form.tableId} onChange={(e) => setForm({ ...form, tableId: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm">
              <option value="">Select Table</option>
              {tables.map((t) => <option key={t.id} value={t.id}>Table {t.tableNumber} (Cap {t.capacity})</option>)}
            </select>
            <input required placeholder="Customer Name" value={form.customerName} onChange={(e) => setForm({ ...form, customerName: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm" />
            <input required placeholder="Phone Number" value={form.customerPhone} onChange={(e) => setForm({ ...form, customerPhone: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm" />
            <div className="grid grid-cols-2 gap-3">
              <input required type="number" min={1} placeholder="Guests" value={form.guestCount} onChange={(e) => setForm({ ...form, guestCount: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm" />
              <input required type="datetime-local" value={form.reservationTime} onChange={(e) => setForm({ ...form, reservationTime: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm" />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl border text-sm">Cancel</button>
              <button type="submit" className="px-4 py-2 rounded-xl bg-orange-500 text-white text-sm font-semibold">Confirm</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
