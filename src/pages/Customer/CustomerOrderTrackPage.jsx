import { useSearchParams, useParams, Link } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, Clock, AlertTriangle } from 'lucide-react';
import { publicApi } from '../../api/publicApi';
import { useWebSocket } from '../../hooks/useWebSocket';
import StatusBadge from '../../components/StatusBadge';
import RefreshButton from '../../components/RefreshButton';

const STEPS = ['PLACED', 'ACCEPTED', 'PREPARING', 'READY', 'SERVED', 'COMPLETED'];

export default function CustomerOrderTrackPage() {
  const { orderNumber } = useParams();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const queryClient = useQueryClient();

  const { data: order, isLoading, isFetching, error, refetch } = useQuery({
    queryKey: ['publicOrder', orderNumber, token],
    queryFn: () => publicApi.trackOrder(orderNumber, token),
    enabled: !!orderNumber && !!token,
  });

  useWebSocket({
    topics: token ? [`/topic/order-track/${token}`] : [],
    enabled: !!token,
    onMessage: (payload) => {
      if (payload?.order) {
        queryClient.setQueryData(['publicOrder', orderNumber, token], payload.order);
      }
    },
  });

  if (isLoading) return <div className="min-h-screen flex items-center justify-center text-sm text-slate-400">Loading order status...</div>;
  if (error || !order) return <div className="min-h-screen flex items-center justify-center text-sm text-rose-500">{error?.message || 'Order not found'}</div>;

  const isPendingPayment = order.status === 'PENDING_PAYMENT';
  const currentIdx = STEPS.indexOf(order.status);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 px-4 py-10">
      <div className="max-w-xl mx-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs text-slate-500 uppercase">Order Tracking</p>
            <h1 className="text-2xl font-bold">{order.orderNumber}</h1>
            <p className="text-xs text-slate-500">{order.restaurantName}</p>
          </div>
          <div className="flex flex-col items-end gap-2">
            <StatusBadge status={order.status} />
            <RefreshButton onClick={() => refetch()} isFetching={isFetching} label="Refresh" />
          </div>
        </div>

        {isPendingPayment && (
          <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
            <div className="text-sm">
              <p className="font-semibold text-amber-900 dark:text-amber-200">
                Payment Pending ({order.paymentMethod})
              </p>
              <p className="text-amber-700 dark:text-amber-300 mt-0.5">
                {order.paymentMethod === 'CASH'
                  ? `Please pay ₹${order.totalAmount} at the cash counter. Your order will enter the kitchen queue once staff confirms cash receipt.`
                  : 'Online payment is pending or failed. Please complete payment before the order can be prepared.'}
              </p>
            </div>
          </div>
        )}

        <div className="space-y-3">
          {STEPS.map((step, idx) => {
            const done = !isPendingPayment && currentIdx >= idx;
            return (
              <div key={step} className="flex items-center gap-3">
                <div className={`w-7 h-7 rounded-full flex items-center justify-center ${done ? 'bg-orange-500 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-400'}`}>
                  {done ? <CheckCircle2 className="w-4 h-4" /> : <Clock className="w-4 h-4" />}
                </div>
                <span className={`text-sm font-medium ${done ? 'text-slate-900 dark:text-slate-100' : 'text-slate-400'}`}>{step}</span>
              </div>
            );
          })}
        </div>

        <div className="border-t border-slate-200 dark:border-slate-800 pt-4 space-y-2 text-sm">
          {order.items?.map((i) => (
            <div key={i.id} className="flex justify-between">
              <span>{i.productName} × {i.quantity}</span>
              <span>₹{i.totalPrice}</span>
            </div>
          ))}
          <div className="flex justify-between font-bold text-base pt-2 border-t border-slate-100 dark:border-slate-800">
            <span>Total</span>
            <span className="text-orange-500">₹{order.totalAmount}</span>
          </div>
          <div className="flex justify-between text-xs text-slate-500">
            <span>Payment Status</span>
            <StatusBadge status={order.paymentStatus} />
          </div>
        </div>

        <div className="text-center pt-2">
          <Link to="/" className="text-sm text-orange-500 font-medium">← Place Another Order</Link>
        </div>
      </div>
    </div>
  );
}
