import { useQuery } from '@tanstack/react-query';
import { tableApi } from '../../api/tableApi';
import StatusBadge from '../../components/StatusBadge';

export default function StaffTablesPage() {
  const { data: tables = [], isLoading } = useQuery({
    queryKey: ['staffTables'],
    queryFn: () => tableApi.list(true),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Active Tables</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">Live table occupancy overview</p>
      </div>

      {isLoading && <p className="text-sm text-slate-400">Loading tables...</p>}
      <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {tables.map((t) => (
          <div key={t.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold">Table {t.tableNumber}</h3>
              <StatusBadge status={t.status} />
            </div>
            <p className="text-xs text-slate-500">Seats {t.capacity} • {t.location || 'Main Dining'}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
