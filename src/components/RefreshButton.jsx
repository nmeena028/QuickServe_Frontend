import { RefreshCw } from 'lucide-react';

export default function RefreshButton({ onClick, isFetching = false, label = 'Refresh' }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={isFetching}
      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-60 transition-colors"
    >
      <RefreshCw className={`w-4 h-4 ${isFetching ? 'animate-spin text-orange-500' : ''}`} />
      <span>{isFetching ? 'Refreshing...' : label}</span>
    </button>
  );
}
