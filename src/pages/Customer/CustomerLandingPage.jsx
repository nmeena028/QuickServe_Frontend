import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { QrCode, UtensilsCrossed, ShieldCheck, ArrowRight } from 'lucide-react';
import { publicApi } from '../../api/publicApi';

export default function CustomerLandingPage() {
  const { data: restaurants = [], isLoading } = useQuery({
    queryKey: ['publicRestaurants'],
    queryFn: publicApi.listRestaurants,
  });

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <header className="border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-orange-500 text-white flex items-center justify-center">
              <UtensilsCrossed className="w-5 h-5" />
            </div>
            <span className="font-bold text-xl">QuickServe</span>
          </div>
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <ShieldCheck className="w-4 h-4 text-orange-500" />
            Staff / Admin Login
          </Link>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-12 space-y-10">
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-orange-500/10 text-orange-500">
            <QrCode className="w-3.5 h-3.5" /> Contactless Restaurant QR Ordering
          </span>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
            Scan the restaurant QR code to browse & order
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm sm:text-base">
            No app download, login, or table selection required. Place multiple orders anytime.
          </p>
        </div>

        {isLoading && <p className="text-center text-sm text-slate-400">Loading restaurants...</p>}

        <div className="grid gap-6 md:grid-cols-2">
          {restaurants.map((r) => (
            <div key={r.slug} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold">{r.name}</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{r.city} • {r.description}</p>
              </div>
              <Link
                to={`/menu/${r.qrToken}`}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-semibold text-sm transition-colors"
              >
                Open Menu & Order <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
