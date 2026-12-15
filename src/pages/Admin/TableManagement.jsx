import { useState, useEffect } from 'react';
import { Table2, Plus, Edit2, Trash2, RefreshCw, X, AlertCircle } from 'lucide-react';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';

export default function TableManagement() {
  const { showToast } = useToast();
  
  // Data States
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form & Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTable, setEditingTable] = useState(null);
  const [tableNumber, setTableNumber] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchTables = async () => {
    setLoading(true);
    try {
      const data = await api.tables.getAll();
      setTables(data || []);
    } catch (err) {
      console.error(err);
      showToast('Failed to load tables', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTables();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!tableNumber) {
      showToast('Table number is required', 'error');
      return;
    }

    setSubmitting(true);
    try {
      if (editingTable) {
        await api.tables.update(editingTable.id, tableNumber);
        showToast(`Table number updated to ${tableNumber}`);
      } else {
        await api.tables.create(tableNumber);
        showToast(`Table ${tableNumber} created successfully`);
      }
      closeModal();
      fetchTables();
    } catch (err) {
      console.error(err);
      showToast(err.message || 'Action failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id, tableNum) => {
    if (!window.confirm(`Are you sure you want to delete Table ${tableNum}?`)) return;
    try {
      await api.tables.delete(id);
      showToast(`Deleted Table ${tableNum}`);
      setTables(prev => prev.filter(t => t.id !== id));
    } catch (err) {
      console.error(err);
      showToast(err.message || 'Failed to delete table', 'error');
    }
  };

  const openAddModal = () => {
    setEditingTable(null);
    setTableNumber('');
    setIsModalOpen(true);
  };

  const openEditModal = (table) => {
    setEditingTable(table);
    setTableNumber(table.tableNumber);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setEditingTable(null);
    setTableNumber('');
    setIsModalOpen(false);
  };

  const getStatusClass = (status) => {
    switch (status?.toUpperCase()) {
      case 'AVAILABLE': return 'available';
      case 'OCCUPIED': return 'occupied';
      case 'RESERVED': return 'reserved';
      default: return '';
    }
  };

  const getStatusBadge = (status) => {
    switch (status?.toUpperCase()) {
      case 'AVAILABLE': return 'badge-success';
      case 'OCCUPIED': return 'badge-danger';
      case 'RESERVED': return 'badge-warning';
      default: return 'badge-secondary';
    }
  };

  if (loading && tables.length === 0) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '80vh' }}>
        <RefreshCw size={36} className="logo-icon spin" style={{ animation: 'spin 2s linear infinite' }} />
        <h3 style={{ marginTop: '1rem', fontFamily: 'Outfit, sans-serif' }}>Loading Tables Setup...</h3>
      </div>
    );
  }

  return (
    <div>
      {/* Page Header */}
      <div className="topbar">
        <div className="topbar-title">
          <h1 style={{ fontFamily: 'Outfit' }}>Table Configuration</h1>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Add tables, modify labels, and check real-time seating statuses.</p>
        </div>

        <div style={{ display: 'flex', gap: '1rem' }}>
          <button className="btn btn-primary btn-sm" onClick={openAddModal}>
            <Plus size={16} /> Add Table
          </button>
          <button className="btn btn-secondary btn-sm" onClick={fetchTables}>
            <RefreshCw size={16} /> Refresh
          </button>
        </div>
      </div>

      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem',
        backgroundColor: 'rgba(249, 115, 22, 0.08)',
        border: '1px solid rgba(249, 115, 22, 0.25)',
        padding: '1rem',
        borderRadius: '12px',
        marginBottom: '2rem',
        textAlign: 'left'
      }}>
        <AlertCircle size={20} color="var(--primary)" style={{ flexShrink: 0 }} />
        <p style={{ fontSize: '0.9rem', color: 'var(--text-primary)' }}>
          <strong>Automated Seating Statuses:</strong> Table statuses are automatically driven by customer actions.
          Tables switch to <strong style={{ color: 'var(--danger)' }}>OCCUPIED</strong> upon order placement, and transition back to <strong style={{ color: 'var(--success)' }}>AVAILABLE</strong> once orders are marked served.
        </p>
      </div>

      {/* Grid List of Tables */}
      {tables.length > 0 ? (
        <div className="tables-grid">
          {tables.map((table) => (
            <div 
              key={table.id} 
              className={`card table-card ${getStatusClass(table.status)}`}
            >
              <div className="table-icon-wrapper">
                <Table2 size={32} />
              </div>
              <span className="table-card-number">Table {table.tableNumber}</span>
              
              <div style={{ marginBottom: '1.25rem' }}>
                <span className={`badge ${getStatusBadge(table.status)}`}>
                  {table.status}
                </span>
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', width: '100%', marginTop: 'auto' }}>
                <button 
                  className="btn btn-secondary btn-sm" 
                  style={{ flexGrow: 1, justifyContent: 'center' }}
                  onClick={() => openEditModal(table)}
                >
                  <Edit2 size={12} /> Edit
                </button>
                <button 
                  className="btn btn-danger btn-sm" 
                  style={{ padding: '0.4rem 0.6rem' }}
                  onClick={() => handleDelete(table.id, table.tableNumber)}
                >
                  <Trash2 size={12} />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="empty-state card">
          <Table2 className="empty-state-icon" size={48} />
          <h3>No Tables Setup</h3>
          <p>Please register your first table to allow customers to check in and place orders.</p>
          <button className="btn btn-primary" style={{ marginTop: '1rem' }} onClick={openAddModal}>
            Register Table
          </button>
        </div>
      )}

      {/* Table Form Modal */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '400px' }}>
            <form onSubmit={handleSubmit}>
              <div className="modal-header">
                <h2 style={{ fontFamily: 'Outfit' }}>{editingTable ? 'Edit Table' : 'Add Table'}</h2>
                <button type="button" onClick={closeModal} style={{ background: 'none', border: 'none', color: 'var(--text-primary)', cursor: 'pointer' }}>
                  <X size={20} />
                </button>
              </div>

              <div className="modal-body">
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Table Name / Number *</label>
                  <input 
                    type="text" 
                    placeholder="E.g., 5, VIP-1" 
                    className="form-control"
                    value={tableNumber}
                    onChange={(e) => setTableNumber(e.target.value)}
                    required
                  />
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                    This label will be shown on the customer self-order page and inside kitchen dashboards.
                  </p>
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary btn-sm" onClick={closeModal}>Cancel</button>
                <button type="submit" className="btn btn-primary btn-sm" disabled={submitting}>
                  {submitting ? 'Saving...' : 'Save Table'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
