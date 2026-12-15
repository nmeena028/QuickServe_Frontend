import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { paymentApi } from '../../api/paymentApi';
import { useToast } from '../../context/ToastContext';
import StatusBadge from '../../components/StatusBadge';

export default function StaffPaymentsPage() {
  const { showToast } = useToast();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['staffPayments'],
    queryFn: () => paymentApi.list({ page: 0, size: 30 }),
  });

  const cashMutation = useMutation({
    mutationFn: (orderId) => paymentApi.recordCounterPayment({ orderId, paymentMethod: 'CASH' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['staffPayments'] });
      showToast('Cash payment confirmed');
    },
    onError: (err) => showToast(err.message, 'error'),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Counter Payments</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">Confirm cash payments for pending orders</p>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
        <table className="w-full text-sm text-left">
          <thead className="text-xs uppercase text-slate-500 bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800">
            <tr>
              <th className="py-3 px-4">Order #</th>
              <th className="py-3 px-4">Method</th>
              <th className="py-3 px-4">Amount</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {isLoading && <tr><td colSpan={5} className="py-6 text-center text-slate-400">Loading...</td></tr>}
            {(data?.content || []).map((p) => (
              <tr key={p.id}>
                <td className="py-3 px-4 font-semibold">{p.orderNumber}</td>
                <td className="py-3 px-4">{p.paymentMethod}</td>
                <td className="py-3 px-4 font-semibold">₹{p.amount}</td>
                <td className="py-3 px-4"><StatusBadge status={p.status} /></td>
                <td className="py-3 px-4 text-right">
                  {p.status === 'PENDING' && (
                    <button
                      onClick={() => cashMutation.mutate(p.orderId)}
                      className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-semibold"
                    >
                      Confirm Cash Paid
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
