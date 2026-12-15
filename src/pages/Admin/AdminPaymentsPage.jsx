import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { paymentApi } from '../../api/paymentApi';
import { useToast } from '../../context/ToastContext';
import StatusBadge from '../../components/StatusBadge';
import RefreshButton from '../../components/RefreshButton';

export default function AdminPaymentsPage() {
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState('');
  const [methodFilter, setMethodFilter] = useState('');

  const { data, isLoading, isFetching, refetch } = useQuery({
    queryKey: ['payments', statusFilter, methodFilter],
    queryFn: () => paymentApi.list({
      status: statusFilter || undefined,
      method: methodFilter || undefined,
      page: 0,
      size: 50,
    }),
  });

  const refundMutation = useMutation({
    mutationFn: ({ id, amount, reason }) => paymentApi.refund(id, { amount, reason }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payments'] });
      showToast('Refund processed');
    },
    onError: (err) => showToast(err.message, 'error'),
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Payments</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Verified cash and Razorpay payment history</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
          >
            <option value="">All Statuses</option>
            <option value="PAID">Paid</option>
            <option value="PENDING">Pending</option>
            <option value="FAILED">Failed</option>
            <option value="CANCELLED">Cancelled</option>
            <option value="REFUNDED">Refunded</option>
          </select>
          <select
            value={methodFilter}
            onChange={(e) => setMethodFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
          >
            <option value="">All Methods</option>
            <option value="CASH">Cash</option>
            <option value="RAZORPAY">Online (Razorpay)</option>
          </select>
          <RefreshButton onClick={() => refetch()} isFetching={isFetching} />
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs uppercase text-slate-500 bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-3 px-4">ID</th>
                <th className="py-3 px-4">Order #</th>
                <th className="py-3 px-4">Method</th>
                <th className="py-3 px-4">Amount</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Gateway / Tx ID</th>
                <th className="py-3 px-4">Received By</th>
                <th className="py-3 px-4">Created</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {isLoading && <tr><td colSpan={9} className="py-6 text-center text-slate-400">Loading...</td></tr>}
              {(data?.content || []).map((p) => (
                <tr key={p.id}>
                  <td className="py-3 px-4 text-xs text-slate-500">#{p.id}</td>
                  <td className="py-3 px-4 font-semibold">{p.orderNumber}</td>
                  <td className="py-3 px-4">{p.paymentMethod}</td>
                  <td className="py-3 px-4 font-semibold">₹{p.amount}</td>
                  <td className="py-3 px-4"><StatusBadge status={p.status} /></td>
                  <td className="py-3 px-4 font-mono text-xs">{p.transactionId || p.razorpayOrderId || '—'}</td>
                  <td className="py-3 px-4 text-xs">{p.receivedByName || (p.paymentMethod === 'RAZORPAY' ? 'Razorpay' : '—')}</td>
                  <td className="py-3 px-4 text-xs text-slate-500">{new Date(p.createdAt).toLocaleString()}</td>
                  <td className="py-3 px-4 text-right">
                    {p.status === 'PAID' && (
                      <button
                        onClick={() => {
                          const reason = window.prompt('Refund reason:');
                          if (reason) refundMutation.mutate({ id: p.id, amount: p.amount, reason });
                        }}
                        className="px-3 py-1 rounded-lg border border-rose-300 text-rose-600 text-xs font-semibold"
                      >
                        Refund
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {!isLoading && !data?.content?.length && (
                <tr><td colSpan={9} className="py-6 text-center text-slate-400">No payments recorded.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
