import { useState, useEffect } from 'react';
import { 
  DollarSign, 
  ShoppingBag, 
  Table2, 
  Layers, 
  Utensils, 
  Activity, 
  RefreshCw,
  Clock,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';

export default function AdminDashboard() {
  const { showToast } = useToast();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [pendingOrders, setPendingOrders] = useState([]);
  const [tables, setTables] = useState([]);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [statsData, ordersData, tablesData] = await Promise.all([
        api.dashboard.getStats(),
        api.orders.getAll(),
        api.tables.getAll()
      ]);

      setStats(statsData);
      
      // Filter pending orders
      const pending = (ordersData || []).filter(o => o.status === 'PENDING').slice(0, 5);
      setPendingOrders(pending);

      // Save tables data
      setTables(tablesData || []);
    } catch (err) {
      console.error('Dashboard Fetch Error:', err);
      showToast('Failed to fetch dashboard metrics', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (loading && !stats) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '80vh' }}>
        <RefreshCw size={36} className="logo-icon spin" style={{ animation: 'spin 2s linear infinite' }} />
        <h3 style={{ marginTop: '1rem', fontFamily: 'Outfit, sans-serif' }}>Assembling Metrics...</h3>
      </div>
    );
  }

  return (
    <div>
      {/* Dashboard Top Header */}
      <div className="topbar">
        <div className="topbar-title">
          <h1 style={{ fontFamily: 'Outfit' }}>Executive Dashboard</h1>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Welcome to QuickServe. Here is your restaurant status overview.</p>
        </div>
        <button className="btn btn-secondary btn-sm" onClick={fetchDashboardData}>
          <RefreshCw size={16} /> Refresh Metrics
        </button>
      </div>

      {/* Metrics Cards Grid */}
      <div className="metrics-grid">
        <div className="card metric-card">
          <div className="metric-icon-wrapper" style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)', color: 'var(--success)' }}>
            <DollarSign size={24} />
          </div>
          <div className="metric-info">
            <span className="metric-label">Total Revenue</span>
            <h2 className="metric-value">${stats?.totalRevenue || 0}</h2>
          </div>
        </div>

        <div className="card metric-card">
          <div className="metric-icon-wrapper" style={{ backgroundColor: 'rgba(249, 115, 22, 0.1)', color: 'var(--primary)' }}>
            <ShoppingBag size={24} />
          </div>
          <div className="metric-info">
            <span className="metric-label">Total Orders</span>
            <h2 className="metric-value">{stats?.totalOrders || 0}</h2>
          </div>
        </div>

        <div className="card metric-card">
          <div className="metric-icon-wrapper" style={{ backgroundColor: 'rgba(59, 130, 246, 0.1)', color: 'var(--info)' }}>
            <Table2 size={24} />
          </div>
          <div className="metric-info">
            <span className="metric-label">Active Tables</span>
            <h2 className="metric-value">{stats?.occupiedTables || 0} / {stats?.totalTables || 0}</h2>
          </div>
        </div>

        <div className="card metric-card">
          <div className="metric-icon-wrapper" style={{ backgroundColor: 'rgba(245, 158, 11, 0.1)', color: 'var(--warning)' }}>
            <Layers size={24} />
          </div>
          <div className="metric-info">
            <span className="metric-label">Menu Items</span>
            <h2 className="metric-value">{stats?.totalProducts || 0}</h2>
          </div>
        </div>
      </div>

      {/* Detailed Overview Split Grid */}
      <div className="dashboard-grid">
        {/* Left Side: Pending Orders list */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
          <h2 style={{ fontSize: '1.25rem', fontFamily: 'Outfit', textAlign: 'left', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Clock size={18} color="var(--warning)" /> Active Pending Orders
          </h2>
          
          <div className="table-container" style={{ border: 'none', boxShadow: 'none' }}>
            {pendingOrders.length > 0 ? (
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Customer</th>
                    <th>Table</th>
                    <th>Total Price</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {pendingOrders.map((order) => (
                    <tr key={order.id}>
                      <td style={{ fontWeight: 'bold' }}>#{order.id}</td>
                      <td>{order.customerName}</td>
                      <td>Table {order.tableNumber}</td>
                      <td style={{ color: 'var(--primary)', fontWeight: 'bold' }}>${order.totalAmount}</td>
                      <td>
                        <span className="badge badge-warning">Pending</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="empty-state">
                <CheckCircle size={32} color="var(--success)" />
                <h4 style={{ marginTop: '1rem' }}>All Caught Up!</h4>
                <p style={{ fontSize: '0.85rem' }}>There are no pending orders waiting in the queue.</p>
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Table Status Breakdown */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
          <h2 style={{ fontSize: '1.25rem', fontFamily: 'Outfit', textAlign: 'left', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Activity size={18} color="var(--primary)" /> Tables Snapshot
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', flexGrow: 1, justifyContent: 'center' }}>
            {/* Occupied Progress */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: '0.4rem' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--danger)' }}></span>
                  Occupied Tables
                </span>
                <span style={{ fontWeight: 'bold' }}>{stats?.occupiedTables || 0}</span>
              </div>
              <div style={{ height: '8px', backgroundColor: 'var(--bg-darker)', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{ 
                  height: '100%', 
                  backgroundColor: 'var(--danger)', 
                  width: `${stats?.totalTables ? (stats.occupiedTables / stats.totalTables) * 100 : 0}%`,
                  transition: 'width 0.5s ease'
                }}></div>
              </div>
            </div>

            {/* Available Progress */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: '0.4rem' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--success)' }}></span>
                  Available Tables
                </span>
                <span style={{ fontWeight: 'bold' }}>{stats?.availableTables || 0}</span>
              </div>
              <div style={{ height: '8px', backgroundColor: 'var(--bg-darker)', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{ 
                  height: '100%', 
                  backgroundColor: 'var(--success)', 
                  width: `${stats?.totalTables ? (stats.availableTables / stats.totalTables) * 100 : 0}%`,
                  transition: 'width 0.5s ease'
                }}></div>
              </div>
            </div>

            {/* Overall stats */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginTop: '1rem', borderTop: '1px solid rgba(51, 65, 85, 0.4)', paddingTop: '1rem' }}>
              <div style={{ backgroundColor: 'var(--bg-darker)', padding: '0.75rem', borderRadius: '8px', textAlign: 'center' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>TOTAL TABLES</span>
                <h4 style={{ fontSize: '1.25rem', marginTop: '0.25rem' }}>{stats?.totalTables || 0}</h4>
              </div>
              <div style={{ backgroundColor: 'var(--bg-darker)', padding: '0.75rem', borderRadius: '8px', textAlign: 'center' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>CATEGORIES</span>
                <h4 style={{ fontSize: '1.25rem', marginTop: '0.25rem' }}>{stats?.totalCategories || 0}</h4>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
