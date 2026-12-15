import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { ChefHat, ClipboardList, CreditCard, LogOut, Moon, Sun, Table2, User } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { useWebSocket } from '../hooks/useWebSocket';

export default function StaffLayout() {
  const { user, accessToken, logout } = useAuth();
  const { dark, toggleTheme } = useTheme();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  useWebSocket({
    topics: user?.restaurantId ? [`/topic/restaurant/${user.restaurantId}/orders`] : [],
    token: accessToken,
    enabled: !!user?.restaurantId,
    onMessage: (payload) => {
      queryClient.invalidateQueries({ queryKey: ['staffOrders'] });
      queryClient.invalidateQueries({ queryKey: ['staffTables'] });
      if (payload?.eventType === 'NEW_ORDER') {
        showToast(`New Order ${payload.order?.orderNumber} — Table ${payload.order?.tableNumber}`, 'info');
      }
    },
  });

  const handleLogout = async () => {
    await logout();
    showToast('Logged out');
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950">
      <header className="h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-20">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-orange-500 text-white flex items-center justify-center">
              <ChefHat className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-lg">QuickServe</span>
              <span className="block text-[11px] uppercase tracking-wider text-orange-500 font-semibold">
                Cash Counter
              </span>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-1">
            {[
              { to: '/staff/orders', label: 'Order Queue', icon: ClipboardList },
              { to: '/staff/tables', label: 'Tables', icon: Table2 },
              { to: '/staff/payments', label: 'Payments', icon: CreditCard },
              { to: '/staff/profile', label: 'Profile', icon: User },
            ].map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-orange-500 text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`
                }
              >
                <Icon className="w-4 h-4" />
                {label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Live Sync
          </span>
          <button
            onClick={toggleTheme}
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            {dark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
          </button>
          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </header>

      <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">
        <Outlet />
      </main>
    </div>
  );
}
