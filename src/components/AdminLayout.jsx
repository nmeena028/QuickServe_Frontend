import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { 
  LayoutDashboard, 
  Utensils, 
  ChefHat, 
  Table2, 
  LogOut, 
  Menu,
  User,
  Shield
} from 'lucide-react';
import { useState } from 'react';

export default function AdminLayout() {
  const { role, email, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    showToast('Logged out successfully');
    navigate('/login');
  };

  return (
    <div className="admin-layout">
      {/* Mobile Sidebar Toggle */}
      <button 
        className="btn btn-secondary btn-circle"
        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
        style={{
          position: 'fixed',
          top: '1rem',
          left: '1rem',
          zIndex: 1010,
          display: window.innerWidth <= 768 ? 'flex' : 'none'
        }}
      >
        <Menu size={20} />
      </button>

      {/* Sidebar Navigation */}
      <aside className={`sidebar ${isSidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-logo">
          <Shield className="logo-icon" size={24} />
          <h2 style={{ fontSize: '1.25rem', fontFamily: 'Outfit' }}>
            Quick<span>Serve</span>
          </h2>
        </div>

        <nav className="sidebar-menu">
          {role === 'ADMIN' && (
            <NavLink 
              to="/admin/dashboard" 
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
              onClick={() => setIsSidebarOpen(false)}
            >
              <LayoutDashboard size={18} />
              Dashboard
            </NavLink>
          )}

          <NavLink 
            to="/admin/orders" 
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            onClick={() => setIsSidebarOpen(false)}
          >
            <ChefHat size={18} />
            Kitchen Board
          </NavLink>

          {role === 'ADMIN' && (
            <>
              <NavLink 
                to="/admin/menu" 
                className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                onClick={() => setIsSidebarOpen(false)}
              >
                <Utensils size={18} />
                Menu Editor
              </NavLink>

              <NavLink 
                to="/admin/tables" 
                className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                onClick={() => setIsSidebarOpen(false)}
              >
                <Table2 size={18} />
                Table Settings
              </NavLink>
            </>
          )}
        </nav>

        <div className="sidebar-footer">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', overflow: 'hidden' }}>
            <User size={16} color="var(--text-muted)" />
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
              {email}
            </span>
          </div>
          <button 
            className="btn btn-secondary btn-sm"
            onClick={handleLogout}
            style={{ width: '100%', justifyContent: 'center' }}
          >
            <LogOut size={16} /> Logout
          </button>
        </div>
      </aside>

      {/* Main Panel Content */}
      <main className="admin-main">
        {/* Render Active Sub-route */}
        <Outlet />
      </main>
    </div>
  );
}
