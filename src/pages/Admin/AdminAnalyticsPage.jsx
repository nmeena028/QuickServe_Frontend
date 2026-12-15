import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { analyticsApi } from '../../api/analyticsApi';

export default function AdminAnalyticsPage() {
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');

  const { data: stats, isLoading } = useQuery({
    queryKey: ['analytics', from, to],
    queryFn: () => analyticsApi.getDashboard({ from: from || undefined, to: to || undefined }),
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Analytics & Reports</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Category sales, average order value, and order status distribution</p>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900" />
          <span>to</span>
          <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900" />
        </div>
      </div>

      {isLoading && <p className="text-sm text-slate-400">Loading analytics...</p>}

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5">
          <p className="text-xs text-slate-500 uppercase">Total Revenue</p>
          <p className="text-2xl font-bold text-emerald-500 mt-1">₹{stats?.totalRevenue ?? 0}</p>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5">
          <p className="text-xs text-slate-500 uppercase">Average Order Value</p>
          <p className="text-2xl font-bold text-orange-500 mt-1">₹{stats?.averageOrderValue ?? 0}</p>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5">
          <p className="text-xs text-slate-500 uppercase">Cancelled Orders</p>
          <p className="text-2xl font-bold text-rose-500 mt-1">{stats?.cancelledOrders ?? 0}</p>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5">
        <h2 className="text-lg font-semibold mb-4">Category-wise Revenue</h2>
        <div className="h-72">
          {stats?.categorySales?.length ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.categorySales}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.2} />
                <XAxis dataKey="categoryName" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="totalRevenue" fill="#f97316" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-sm text-slate-400">No category sales data yet.</div>
          )}
        </div>
      </div>
    </div>
  );
}
