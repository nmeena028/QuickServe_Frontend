import { useQuery } from '@tanstack/react-query';
import {
  DollarSign,
  ShoppingBag,
  Clock,
  CheckCircle2,
  Table2,
  AlertTriangle,
  RefreshCw,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { analyticsApi } from '../../api/analyticsApi';
import { orderApi } from '../../api/orderApi';
import StatusBadge from '../../components/StatusBadge';

export default function AdminDashboardPage() {
  const { data: stats, isLoading, refetch } = useQuery({
    queryKey: ['analytics'],
    queryFn: () => analyticsApi.getDashboard(),
  });

  const { data: recentOrdersPage } = useQuery({
    queryKey: ['orders', 'recent'],
    queryFn: () => orderApi.list({ page: 0, size: 6 }),
  });

  if (isLoading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-28 rounded-2xl bg-slate-200 dark:bg-slate-800 animate-pulse" />
        ))}
      </div>
    );
  }

  const statusDist = stats?.orderStatusDistribution || {};
  const preparingCount = (statusDist.ACCEPTED || 0) + (statusDist.PREPARING || 0);
  const readyCount = statusDist.READY || 0;

  const cards = [
    { label: "Today's Revenue", value: `₹${stats?.todayRevenue ?? 0}`, icon: DollarSign, color: 'text-emerald-500 bg-emerald-500/10' },
    { label: 'Total Orders', value: stats?.totalOrders ?? 0, icon: ShoppingBag, color: 'text-orange-500 bg-orange-500/10' },
    { label: 'Pending / Preparing', value: `${stats?.pendingOrders ?? 0} (${preparingCount} prep)`, icon: Clock, color: 'text-amber-500 bg-amber-500/10' },
    { label: 'Ready / Completed', value: `${readyCount} / ${stats?.completedOrders ?? 0}`, icon: CheckCircle2, color: 'text-sky-500 bg-sky-500/10' },
    { label: 'Active Tables', value: `${stats?.occupiedTables ?? 0} / ${stats?.totalTables ?? 0}`, icon: Table2, color: 'text-indigo-500 bg-indigo-500/10' },
    { label: 'Low Stock Alerts', value: stats?.lowStockCount ?? 0, icon: AlertTriangle, color: 'text-rose-500 bg-rose-500/10' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Executive Dashboard</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Real-time restaurant performance, orders, and table utilization
          </p>
        </div>
        <button
          onClick={() => refetch()}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-800"
        >
          <RefreshCw className="w-4 h-4" />
          Refresh
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div
              key={c.label}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex items-center gap-4"
            >
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${c.color}`}>
                <Icon className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  {c.label}
                </p>
                <p className="text-2xl font-bold mt-0.5">{c.value}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5">
          <h2 className="text-lg font-semibold mb-4">Daily Revenue Trend</h2>
          <div className="h-72">
            {stats?.salesByDay?.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={stats.salesByDay}>
                  <defs>
                    <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f97316" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.2} />
                  <XAxis dataKey="period" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Area type="monotone" dataKey="revenue" stroke="#f97316" strokeWidth={2} fill="url(#revGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-sm text-slate-400">
                No sales data recorded in this period yet.
              </div>
            )}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5">
          <h2 className="text-lg font-semibold mb-4">Popular Food Items</h2>
          {stats?.popularItems?.length ? (
            <div className="space-y-3">
              {stats.popularItems.map((item) => (
                <div key={item.productId} className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-800 last:border-0">
                  <div>
                    <p className="text-sm font-medium">{item.productName}</p>
                    <p className="text-xs text-slate-500">{item.totalQuantity} sold</p>
                  </div>
                  <span className="text-sm font-semibold text-orange-500">₹{item.totalRevenue}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-400 py-8 text-center">No item sales yet.</p>
          )}
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5">
        <h2 className="text-lg font-semibold mb-4">Recent Orders</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs uppercase text-slate-500 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-3 px-3">Order #</th>
                <th className="py-3 px-3">Table</th>
                <th className="py-3 px-3">Customer</th>
                <th className="py-3 px-3">Total</th>
                <th className="py-3 px-3">Payment</th>
                <th className="py-3 px-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {(recentOrdersPage?.content || []).map((o) => (
                <tr key={o.id}>
                  <td className="py-3 px-3 font-semibold">{o.orderNumber}</td>
                  <td className="py-3 px-3">Table {o.tableNumber}</td>
                  <td className="py-3 px-3">{o.customerName}</td>
                  <td className="py-3 px-3 font-semibold">₹{o.totalAmount}</td>
                  <td className="py-3 px-3"><StatusBadge status={o.paymentStatus} /></td>
                  <td className="py-3 px-3"><StatusBadge status={o.status} /></td>
                </tr>
              ))}
              {!recentOrdersPage?.content?.length && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">No orders yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
