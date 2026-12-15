import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Search, Eye, Receipt, X } from 'lucide-react';
import { orderApi } from '../../api/orderApi';
import { useToast } from '../../context/ToastContext';
import StatusBadge from '../../components/StatusBadge';

const STATUSES = ['', 'PLACED', 'ACCEPTED', 'PREPARING', 'READY', 'SERVED', 'COMPLETED', 'CANCELLED'];

const NEXT_STATUS = {
  PLACED: 'ACCEPTED',
  ACCEPTED: 'PREPARING',
  PREPARING: 'READY',
  READY: 'SERVED',
  SERVED: 'COMPLETED',
};

export default function AdminOrdersPage() {
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [billData, setBillData] = useState(null);

  const { data, isLoading } = useQuery({
    queryKey: ['orders', statusFilter, search, page],
    queryFn: () => orderApi.list({ status: statusFilter || undefined, search: search || undefined, page, size: 15 }),
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status, reason }) => orderApi.updateStatus(id, { status, reason }),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['analytics'] });
      setSelectedOrder(updated);
      showToast(`Order ${updated.orderNumber} updated to ${updated.status}`);
    },
    onError: (err) => showToast(err.message, 'error'),
  });

  const handleCancel = (order) => {
    const reason = window.prompt('Enter cancellation reason:');
    if (!reason) return;
    statusMutation.mutate({ id: order.id, status: 'CANCELLED', reason });
  };

  const handleViewBill = async (orderId) => {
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
          <h1 className="text-2xl font-bold">Order Management</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Track, filter, advance, or cancel restaurant orders
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Order #, customer, phone..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(0); }}
              className="pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setPage(0); }}
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
          >
            <option value="">All Statuses</option>
            {STATUSES.filter(Boolean).map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs uppercase text-slate-500 bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-3 px-4">Order #</th>
                <th className="py-3 px-4">Table</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Items</th>
                <th className="py-3 px-4">Total</th>
                <th className="py-3 px-4">Payment</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {isLoading && (
                <tr><td colSpan={8} className="py-8 text-center text-slate-400">Loading orders...</td></tr>
              )}
              {(data?.content || []).map((o) => (
                <tr key={o.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="py-3 px-4 font-semibold">{o.orderNumber}</td>
                  <td className="py-3 px-4">Table {o.tableNumber}</td>
                  <td className="py-3 px-4">
                    <div>{o.customerName}</div>
                    <div className="text-xs text-slate-500">{o.phoneNumber}</div>
                  </td>
                  <td className="py-3 px-4">{o.items?.length || 0} items</td>
                  <td className="py-3 px-4 font-semibold">₹{o.totalAmount}</td>
                  <td className="py-3 px-4"><StatusBadge status={o.paymentStatus} /></td>
                  <td className="py-3 px-4"><StatusBadge status={o.status} /></td>
                  <td className="py-3 px-4 text-right space-x-2">
                    <button
                      onClick={() => setSelectedOrder(o)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      <Eye className="w-3.5 h-3.5" /> Details
                    </button>
                    <button
                      onClick={() => handleViewBill(o.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      <Receipt className="w-3.5 h-3.5" /> Bill
                    </button>
                  </td>
                </tr>
              ))}
              {!isLoading && !data?.content?.length && (
                <tr><td colSpan={8} className="py-8 text-center text-slate-400">No orders found.</td></tr>
              )}
            </tbody>
          </table>
        </div>

        {data && data.totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-slate-200 dark:border-slate-800 text-sm">
            <span>Page {data.page + 1} of {data.totalPages}</span>
            <div className="space-x-2">
              <button disabled={page === 0} onClick={() => setPage((p) => p - 1)} className="px-3 py-1 rounded-lg border disabled:opacity-40">Prev</button>
              <button disabled={data.last} onClick={() => setPage((p) => p + 1)} className="px-3 py-1 rounded-lg border disabled:opacity-40">Next</button>
            </div>
          </div>
        )}
      </div>

      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4" onClick={() => setSelectedOrder(null)}>
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-lg w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">{selectedOrder.orderNumber}</h2>
              <button onClick={() => setSelectedOrder(null)}><X className="w-5 h-5" /></button>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span>Table {selectedOrder.tableNumber} • {selectedOrder.customerName}</span>
              <StatusBadge status={selectedOrder.status} />
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-800 border-y border-slate-200 dark:border-slate-800 py-2">
              {selectedOrder.items?.map((item) => (
                <div key={item.id} className="py-2 flex justify-between text-sm">
                  <div>
                    <p className="font-medium">{item.productName} × {item.quantity}</p>
                    {item.sizeName && <p className="text-xs text-slate-500">Size: {item.sizeName}</p>}
                    {item.addons && <p className="text-xs text-slate-500">Add-ons: {item.addons}</p>}
                  </div>
                  <span className="font-semibold">₹{item.totalPrice}</span>
                </div>
              ))}
            </div>
            <div className="text-sm space-y-1">
              <div className="flex justify-between"><span>Subtotal</span><span>₹{selectedOrder.subtotal}</span></div>
              <div className="flex justify-between"><span>Discount</span><span>-₹{selectedOrder.discountAmount}</span></div>
              <div className="flex justify-between"><span>Tax</span><span>₹{selectedOrder.taxAmount}</span></div>
              <div className="flex justify-between font-bold text-base pt-1"><span>Total</span><span className="text-orange-500">₹{selectedOrder.totalAmount}</span></div>
            </div>
            <div className="flex flex-wrap gap-2 justify-end pt-2">
              {['PLACED', 'ACCEPTED', 'PREPARING'].includes(selectedOrder.status) && (
                <button
                  onClick={() => handleCancel(selectedOrder)}
                  className="px-4 py-2 rounded-xl bg-rose-500 hover:bg-rose-600 text-white text-sm font-semibold"
                >
                  Cancel Order
                </button>
              )}
              {NEXT_STATUS[selectedOrder.status] && (
                <button
                  onClick={() => statusMutation.mutate({ id: selectedOrder.id, status: NEXT_STATUS[selectedOrder.status] })}
                  className="px-4 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold"
                >
                  Move to {NEXT_STATUS[selectedOrder.status]}
                </button>
              )}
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
            <p className="text-xs text-slate-500">{billData.restaurantAddress} • {billData.restaurantPhone}</p>
            <div className="text-sm border-y border-slate-200 dark:border-slate-800 py-2">
              <p>Bill for <strong>{billData.orderNumber}</strong> (Table {billData.tableNumber})</p>
              <p>Customer: {billData.customerName}</p>
            </div>
            <div className="space-y-1 text-sm">
              {billData.items?.map((i) => (
                <div key={i.id} className="flex justify-between">
                  <span>{i.productName} × {i.quantity}</span>
                  <span>₹{i.totalPrice}</span>
                </div>
              ))}
            </div>
            <div className="border-t border-slate-200 dark:border-slate-800 pt-2 text-sm space-y-1">
              <div className="flex justify-between"><span>Subtotal</span><span>₹{billData.subtotal}</span></div>
              <div className="flex justify-between"><span>Discount</span><span>-₹{billData.discountAmount}</span></div>
              <div className="flex justify-between"><span>Tax ({billData.taxRate}%)</span><span>₹{billData.taxAmount}</span></div>
              <div className="flex justify-between font-bold text-base"><span>Grand Total</span><span>₹{billData.totalAmount}</span></div>
              <div className="flex justify-between pt-1"><span>Payment</span><StatusBadge status={billData.paymentStatus} /></div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
