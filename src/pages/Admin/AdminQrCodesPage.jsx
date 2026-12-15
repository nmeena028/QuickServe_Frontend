import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Download, RefreshCw, ExternalLink, QrCode } from 'lucide-react';
import { Link } from 'react-router-dom';
import { restaurantApi } from '../../api/restaurantApi';
import { useToast } from '../../context/ToastContext';

export default function AdminQrCodesPage() {
  const { showToast } = useToast();
  const queryClient = useQueryClient();

  const { data: restaurant, isLoading } = useQuery({
    queryKey: ['restaurantProfile'],
    queryFn: restaurantApi.getProfile,
  });

  const regenMutation = useMutation({
    mutationFn: restaurantApi.regenerateQr,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['restaurantProfile'] });
      showToast('Restaurant QR token regenerated');
    },
    onError: (err) => showToast(err.message, 'error'),
  });

  const handleDownload = async () => {
    try {
      const blob = await restaurantApi.downloadQrBlob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${restaurant?.slug || 'restaurant'}-qr.png`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  if (isLoading) return <p className="text-sm text-slate-400">Loading restaurant QR...</p>;

  return (
    <div className="max-w-xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Restaurant QR Code</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          One permanent QR code for {restaurant?.name}. Customers scan this to browse the menu and place orders.
        </p>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-orange-500/10 text-orange-500 flex items-center justify-center">
            <QrCode className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold">{restaurant?.name}</h2>
            <p className="text-xs text-slate-500">Permanent Restaurant-Wide QR</p>
          </div>
        </div>

        <p className="text-xs font-mono bg-slate-100 dark:bg-slate-800 p-3 rounded-xl break-all">
          {restaurant?.qrToken || 'Not generated'}
        </p>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={handleDownload}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold"
          >
            <Download className="w-4 h-4" /> Download PNG
          </button>
          <button
            onClick={() => {
              if (window.confirm('Regenerating will invalidate the previous QR code. Continue?')) {
                regenMutation.mutate();
              }
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium"
          >
            <RefreshCw className="w-4 h-4" /> Regenerate
          </button>
          {restaurant?.qrToken && (
            <Link
              to={`/menu/${restaurant.qrToken}`}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium"
            >
              <ExternalLink className="w-4 h-4" /> Preview Menu
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
