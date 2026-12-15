import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Receipt, CreditCard, X, Banknote } from 'lucide-react';
import { orderApi } from '../../api/orderApi';
import { paymentApi } from '../../api/paymentApi';
import { useToast } from '../../context/ToastContext';
import StatusBadge from '../../components/StatusBadge';
import RefreshButton from '../../components/RefreshButton';

const TABS = [
  { key: 'PENDING_CASH', label: 'Pending Counter Payments' },
  { key: 'PLACED', label: 'New Paid Orders', statuses: ['PLACED'] },
  { key: 'PREPARING', label: 'Preparing', statuses: ['ACCEPTED', 'PREPARING'] },
  { key: 'READY', label: 'Ready to Serve', statuses: ['READY'] },
  { key: 'SERVED', label: 'Served', statuses: ['SERVED'] },
  { key: 'COMPLETED', label: 'Completed', statuses: ['COMPLETED'] },
];

const NEXT_ACTION = {
  PLACED: { label: 'Accept Order', next: 'ACCEPTED', color: 'bg-sky-500 hover:bg-sky-600' },
  ACCEPTED: { label: 'Start Preparing', next: 'PREPARING', color: 'bg-indigo-500 hover:bg-indigo-600' },
  PREPARING: { label: 'Mark Ready', next: 'READY', color: 'bg-emerald-500 hover:bg-emerald-600' },
  READY: { label: 'Mark Served', next: 'SERVED', color: 'bg-teal-500 hover:bg-teal-600' },
  SERVED: { label: 'Complete Order', next: 'COMPLETED', color: 'bg-slate-800 hover:bg-slate-900 dark:bg-slate-700' },
};

export default function StaffOrdersPage() {
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState('PENDING_CASH');
  const [billData, setBillData] = useState(null);
  const [confirmCashOrder, setConfirmCashOrder] = useState(null);

  const { data: ordersPage, isLoading, isFetching: fetchingOrders, refetch: refetchOrders } = useQuery({
    queryKey: ['staffOrders'],
    queryFn: () => orderApi.list({ excludePendingPayment: true, page: 0, size: 100 }),
  });

  const { data: pendingCashOrders = [], isFetching: fetchingPending, refetch: refetchPending } = useQuery({
    queryKey: ['pendingCounterPayments'],
    queryFn: orderApi.getPendingCounterPayments,
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }) => orderApi.updateStatus(id, { status }),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ['staffOrders'] });
      showToast(`Order ${updated.orderNumber} → ${updated.status}`);
    },
    onError: (err) => showToast(err.message, 'error'),
  });

  const cashMutation = useMutation({
    mutationFn: (orderId) => paymentApi.recordCounterPayment({ orderId, paymentMethod: 'CASH' }),
    onSuccess: () => {
      setConfirmCashOrder(null);
      queryClient.invalidateQueries({ queryKey: ['pendingCounterPayments'] });
      queryClient.invalidateQueries({ queryKey: ['staffOrders'] });
      queryClient.invalidateQueries({ queryKey: ['staffPayments'] });
      showToast('Cash payment confirmed! Order moved to Staff Queue.');
    },
    onError: (err) => showToast(err.message, 'error'),
  });

  const allPaidOrders = ordersPage?.content || [];
  const currentTab = TABS.find((t) => t.key === activeTab);
  const filtered = activeTab === 'PENDING_CASH'
    ? pendingCashOrders
    : allPaidOrders.filter((o) => currentTab.statuses.includes(o.status));

  const handleRefresh = () => {
    refetchOrders();
    refetchPending();
  };

  const openBill = async (orderId) => {
    try {
      const bill = await orderApi.generateBill(orderId);
      setBillData(bill);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Counter & Kitchen Queue</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Confirm pending cash payments first; only PAID orders enter the Staff Order Queue
          </p>
        </div>
        <RefreshButton onClick={handleRefresh} isFetching={fetchingOrders || fetchingPending} />
      </div>

      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => {
          const count = t.key === 'PENDING_CASH'
            ? pendingCashOrders.length
            : allPaidOrders.filter((o) => t.statuses.includes(o.status)).length;
          return (
            <button
              key={t.key}
              onClick={() => setActiveTab(t.key)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors flex items-center gap-2 ${
                activeTab === t.key
                  ? 'bg-orange-500 text-white'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              {t.label}
              <span className="px-2 py-0.5 rounded-full text-xs bg-black/10 dark:bg-white/10">{count}</span>
            </button>
          );
        })}
      </div>

      {isLoading && <p className="text-sm text-slate-400">Loading orders...</p>}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((o) => {
          const action = activeTab !== 'PENDING_CASH' ? NEXT_ACTION[o.status] : null;
          return (
            <div key={o.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col gap-3">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-xs font-semibold text-orange-500">{o.orderNumber}</span>
                  <h3 className="text-lg font-bold">{o.customerName}</h3>
                  <p className="text-xs text-slate-500">
                    {o.phoneNumber} • {new Date(o.createdAt).toLocaleTimeString()}
                  </p>
                </div>
                <StatusBadge status={o.status} />
              </div>

              <div className="border-y border-slate-100 dark:border-slate-800 py-2 space-y-1 text-sm">
                {o.items?.map((item) => (
                  <div key={item.id} className="flex justify-between">
                    <span>{item.productName} × {item.quantity}</span>
                    <span className="font-medium">₹{item.totalPrice}</span>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between text-sm">
                <span className="font-bold text-base">₹{o.totalAmount}</span>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-500">{o.paymentMethod}</span>
                  <StatusBadge status={o.paymentStatus} />
                </div>
              </div>

              <div className="flex flex-wrap gap-2 mt-auto pt-2">
                {activeTab === 'PENDING_CASH' && (
                  <button
                    onClick={() => setConfirmCashOrder(o)}
                    className="flex-1 py-2 px-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                  >
                    <Banknote className="w-4 h-4" /> RECEIVE CASH
                  </button>
                )}
                {action && (
                  <button
                    onClick={() => statusMutation.mutate({ id: o.id, status: action.next })}
                    disabled={statusMutation.isPending}
                    className={`flex-1 py-2 px-3 rounded-xl text-white text-xs font-semibold ${action.color}`}
                  >
                    {action.label}
                  </button>
                )}
                <button
                  onClick={() => openBill(o.id)}
                  className="py-2 px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium inline-flex items-center gap-1"
                >
                  <Receipt className="w-3.5 h-3.5" /> Bill
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {!isLoading && filtered.length === 0 && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-10 text-center text-sm text-slate-400">
          No orders in {currentTab.label}.
        </div>
      )}

      {confirmCashOrder && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4" onClick={() => setConfirmCashOrder(null)}>
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-bold">Confirm Cash Receipt</h2>
              <button onClick={() => setConfirmCashOrder(null)}><X className="w-5 h-5" /></button>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Confirm that you have received exact cash for order <strong>{confirmCashOrder.orderNumber}</strong> ({confirmCashOrder.customerName}):
            </p>
            <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-center">
              <span className="text-xs uppercase text-emerald-700 dark:text-emerald-300 font-semibold">Exact Amount</span>
              <p className="text-3xl font-bold text-emerald-600 dark:text-emerald-400">₹{confirmCashOrder.totalAmount}</p>
            </div>
            <div className="flex justify-end gap-2">
              <button onClick={() => setConfirmCashOrder(null)} className="px-4 py-2 rounded-xl border text-sm">Cancel</button>
              <button
                disabled={cashMutation.isPending}
                onClick={() => cashMutation.mutate(confirmCashOrder.id)}
                className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-semibold disabled:opacity-50"
              >
                {cashMutation.isPending ? 'Confirming...' : 'Confirm & Move to Queue'}
              </button>
            </div>
          </div>
        </div>
      )}

      {billData && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4" onClick={() => setBillData(null)}>
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-3" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-bold">{billData.restaurantName}</h2>
              <button onClick={() => setBillData(null)}><X className="w-5 h-5" /></button>
            </div>
            <p className="text-sm">Order <strong>{billData.orderNumber}</strong></p>
            <div className="border-y border-slate-200 dark:border-slate-800 py-2 space-y-1 text-sm">
              {billData.items?.map((i) => (
                <div key={i.id} className="flex justify-between">
                  <span>{i.productName} × {i.quantity}</span>
                  <span>₹{i.totalPrice}</span>
                </div>
              ))}
            </div>
            <div className="text-sm space-y-1">
              <div className="flex justify-between"><span>Subtotal</span><span>₹{billData.subtotal}</span></div>
              <div className="flex justify-between"><span>Tax ({billData.taxRate}%)</span><span>₹{billData.taxAmount}</span></div>
              <div className="flex justify-between font-bold text-base"><span>Total</span><span>₹{billData.totalAmount}</span></div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
