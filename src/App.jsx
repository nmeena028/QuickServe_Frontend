import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import ProtectedRoute from './components/ProtectedRoute';

import AdminLayout from './layouts/AdminLayout';
import StaffLayout from './layouts/StaffLayout';

import CustomerLandingPage from './pages/Customer/CustomerLandingPage';
import CustomerMenuPage from './pages/Customer/CustomerMenuPage';
import CustomerOrderTrackPage from './pages/Customer/CustomerOrderTrackPage';
import LoginPage from './pages/Auth/LoginPage';
import ProfilePage from './pages/Shared/ProfilePage';

import AdminDashboardPage from './pages/Admin/AdminDashboardPage';
import AdminOrdersPage from './pages/Admin/AdminOrdersPage';
import AdminMenuPage from './pages/Admin/AdminMenuPage';
import AdminCategoriesPage from './pages/Admin/AdminCategoriesPage';
import AdminTablesPage from './pages/Admin/AdminTablesPage';
import AdminQrCodesPage from './pages/Admin/AdminQrCodesPage';
import AdminStaffPage from './pages/Admin/AdminStaffPage';
import AdminCustomersPage from './pages/Admin/AdminCustomersPage';
import AdminPaymentsPage from './pages/Admin/AdminPaymentsPage';
import AdminInventoryPage from './pages/Admin/AdminInventoryPage';
import AdminReservationsPage from './pages/Admin/AdminReservationsPage';
import AdminAnalyticsPage from './pages/Admin/AdminAnalyticsPage';
import AdminSettingsPage from './pages/Admin/AdminSettingsPage';

import StaffOrdersPage from './pages/Staff/StaffOrdersPage';
import StaffTablesPage from './pages/Staff/StaffTablesPage';
import StaffPaymentsPage from './pages/Staff/StaffPaymentsPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 10000,
      retry: 1,
    },
  },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <ToastProvider>
            <BrowserRouter>
              <Routes>
                <Route path="/" element={<CustomerLandingPage />} />
                <Route path="/menu/:qrToken" element={<CustomerMenuPage />} />
                <Route path="/track/:orderNumber" element={<CustomerOrderTrackPage />} />
                <Route path="/login" element={<LoginPage />} />

                <Route
                  path="/admin"
                  element={
                    <ProtectedRoute allowedRoles={['ADMIN']}>
                      <AdminLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route index element={<Navigate to="/admin/dashboard" replace />} />
                  <Route path="dashboard" element={<AdminDashboardPage />} />
                  <Route path="orders" element={<AdminOrdersPage />} />
                  <Route path="menu" element={<AdminMenuPage />} />
                  <Route path="categories" element={<AdminCategoriesPage />} />
                  <Route path="tables" element={<AdminTablesPage />} />
                  <Route path="qr-codes" element={<AdminQrCodesPage />} />
                  <Route path="staff" element={<AdminStaffPage />} />
                  <Route path="customers" element={<AdminCustomersPage />} />
                  <Route path="payments" element={<AdminPaymentsPage />} />
                  <Route path="inventory" element={<AdminInventoryPage />} />
                  <Route path="reservations" element={<AdminReservationsPage />} />
                  <Route path="analytics" element={<AdminAnalyticsPage />} />
                  <Route path="settings" element={<AdminSettingsPage />} />
                  <Route path="profile" element={<ProfilePage />} />
                </Route>

                <Route
                  path="/staff"
                  element={
                    <ProtectedRoute allowedRoles={['STAFF', 'ADMIN']}>
                      <StaffLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route index element={<Navigate to="/staff/orders" replace />} />
                  <Route path="orders" element={<StaffOrdersPage />} />
                  <Route path="tables" element={<StaffTablesPage />} />
                  <Route path="payments" element={<StaffPaymentsPage />} />
                  <Route path="profile" element={<ProfilePage />} />
                </Route>

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </BrowserRouter>
          </ToastProvider>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
