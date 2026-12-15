import { useState, useEffect } from 'react';
import { ChefHat, RefreshCw, Eye, Check, X, Search } from 'lucide-react';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';

export default function OrderManagement() {
  const { showToast } = useToast();
  
  // Data States
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // Selected Order for Detail Modal
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const data = await api.orders.getAll();
      setOrders(data || []);
    } catch (err) {
      console.error('Fetch Orders Error:', err);
      showToast('Failed to load orders', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
    
    // Auto-refresh orders every 15 seconds for live kitchen board feel
    const interval = setInterval(fetchOrders, 15000);
    return () => clearInterval(interval);
  }, []);

  const handleUpdateStatus = async (orderId, newStatus) => {
    try {
      await api.orders.updateStatus(orderId, newStatus);
      showToast(`Order #${orderId} marked as ${newStatus}`);
      
      // Update local state directly
      setOrders((prev) => 
        prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o)
      );

      // If updating the active modal order, update it too
      if (selectedOrder && selectedOrder.id === orderId) {
        setSelectedOrder(prev => ({ ...prev, status: newStatus }));
      }
    } catch (err) {
      console.error('Update Status Error:', err);
      showToast(err.message || 'Failed to update order status', 'error');
    }
  };

  const openDetails = (order) => {
    setSelectedOrder(order);
    setIsModalOpen(true);
  };

  const closeDetails = () => {
    setSelectedOrder(null);
    setIsModalOpen(false);
  };

  // Filter orders by search query
  const filteredOrders = orders.filter((o) => {
    const query = searchQuery.toLowerCase();
    return (
      o.customerName?.toLowerCase().includes(query) ||
      o.phoneNumber?.includes(query) ||
      o.tableNumber?.toLowerCase().includes(query) ||
      o.id.toString().includes(query)
    );
  });

  // Group orders by Status
  const pendingOrders = filteredOrders.filter(o => o.status === 'PENDING');
  const confirmedOrders = filteredOrders.filter(o => o.status === 'CONFIRMED');
  const completedOrders = filteredOrders.filter(o => o.status === 'COMPLETED');
  const cancelledOrders = filteredOrders.filter(o => o.status === 'CANCELLED');

  const getStatusBadgeClass = (status) => {
    switch (status?.toUpperCase()) {
      case 'PENDING': return 'badge-warning';
      case 'CONFIRMED': return 'badge-info';
      case 'COMPLETED': return 'badge-success';
      case 'CANCELLED': return 'badge-danger';
      default: return 'badge-secondary';
    }
  };

  if (loading && orders.length === 0) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '80vh' }}>
        <RefreshCw size={36} className="logo-icon spin" style={{ animation: 'spin 2s linear infinite' }} />
        <h3 style={{ marginTop: '1rem', fontFamily: 'Outfit, sans-serif' }}>Loading Kitchen Board...</h3>
      </div>
    );
  }

  return (
    <div>
      {/* Page Header */}
      <div className="topbar">
        <div className="topbar-title">
          <h1 style={{ fontFamily: 'Outfit', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <ChefHat size={28} className="logo-icon" /> Live Kitchen Board
          </h1>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Manage orders, push status updates, and track table queues.</p>
        </div>

        <div style={{ display: 'flex', gap: '1rem' }}>
          <div className="search-input-wrapper" style={{ minWidth: '250px' }}>
            <Search className="search-icon" size={16} />
            <input 
              type="text" 
              placeholder="Search active orders..." 
              className="form-control" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <button className="btn btn-secondary btn-sm" onClick={fetchOrders}>
            <RefreshCw size={16} /> Refresh
          </button>
        </div>
      </div>

      {/* Orders Board Columns */}
      <div className="orders-board">
        {/* Column 1: Pending */}
        <div className="order-column">
          <div className="order-column-header">
            <span className="order-column-title">
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--warning)' }}></span>
              Pending Queue
            </span>
            <span className="order-column-count">{pendingOrders.length}</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', overflowY: 'auto', maxHeight: '600px' }}>
            {pendingOrders.map((order) => (
              <div key={order.id} className="order-card" onClick={() => openDetails(order)}>
                <div className="order-card-header">
                  <span className="order-number">Order #{order.id}</span>
                  <span className="badge badge-warning">Pending</span>
                </div>
                <p className="order-details-summary">
                  Table {order.tableNumber} • {order.items?.length || 0} items
                </p>
                <div className="order-card-footer">
                  <span className="order-customer">{order.customerName}</span>
                  <span className="order-amount">${order.totalAmount}</span>
                </div>
              </div>
            ))}
            {pendingOrders.length === 0 && (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', padding: '2rem 0' }}>No pending orders</p>
            )}
          </div>
        </div>

        {/* Column 2: Confirmed (In preparation) */}
        <div className="order-column">
          <div className="order-column-header">
            <span className="order-column-title">
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--info)' }}></span>
              Preparing
            </span>
            <span className="order-column-count">{confirmedOrders.length}</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', overflowY: 'auto', maxHeight: '600px' }}>
            {confirmedOrders.map((order) => (
              <div key={order.id} className="order-card" onClick={() => openDetails(order)}>
                <div className="order-card-header">
                  <span className="order-number">Order #{order.id}</span>
                  <span className="badge badge-info">Cooking</span>
                </div>
                <p className="order-details-summary">
                  Table {order.tableNumber} • {order.items?.length || 0} items
                </p>
                <div className="order-card-footer">
                  <span className="order-customer">{order.customerName}</span>
                  <span className="order-amount">${order.totalAmount}</span>
                </div>
              </div>
            ))}
            {confirmedOrders.length === 0 && (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', padding: '2rem 0' }}>No orders in prep</p>
            )}
          </div>
        </div>

        {/* Column 3: Served / Completed */}
        <div className="order-column">
          <div className="order-column-header">
            <span className="order-column-title">
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--success)' }}></span>
              Completed
            </span>
            <span className="order-column-count">{completedOrders.length}</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', overflowY: 'auto', maxHeight: '600px' }}>
            {completedOrders.map((order) => (
              <div key={order.id} className="order-card" onClick={() => openDetails(order)}>
                <div className="order-card-header">
                  <span className="order-number">Order #{order.id}</span>
                  <span className="badge badge-success">Served</span>
                </div>
                <p className="order-details-summary">
                  Table {order.tableNumber} • {order.items?.length || 0} items
                </p>
                <div className="order-card-footer">
                  <span className="order-customer">{order.customerName}</span>
                  <span className="order-amount">${order.totalAmount}</span>
                </div>
              </div>
            ))}
            {completedOrders.length === 0 && (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', padding: '2rem 0' }}>No completed orders</p>
            )}
          </div>
        </div>

        {/* Column 4: Cancelled */}
        <div className="order-column">
          <div className="order-column-header">
            <span className="order-column-title">
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--danger)' }}></span>
              Cancelled
            </span>
            <span className="order-column-count">{cancelledOrders.length}</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', overflowY: 'auto', maxHeight: '600px' }}>
            {cancelledOrders.map((order) => (
              <div key={order.id} className="order-card" onClick={() => openDetails(order)}>
                <div className="order-card-header">
                  <span className="order-number">Order #{order.id}</span>
                  <span className="badge badge-danger">Cancelled</span>
                </div>
                <p className="order-details-summary">
                  Table {order.tableNumber} • {order.items?.length || 0} items
                </p>
                <div className="order-card-footer">
                  <span className="order-customer">{order.customerName}</span>
                  <span className="order-amount">${order.totalAmount}</span>
                </div>
              </div>
            ))}
            {cancelledOrders.length === 0 && (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', padding: '2rem 0' }}>No cancelled orders</p>
            )}
          </div>
        </div>
      </div>

      {/* Order Detail & Actions Modal */}
      {isModalOpen && selectedOrder && (
        <div className="modal-overlay" onClick={closeDetails}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 style={{ fontFamily: 'Outfit' }}>Order Detail #{selectedOrder.id}</h2>
              <button 
                onClick={closeDetails}
                style={{ background: 'none', border: 'none', color: 'var(--text-primary)', cursor: 'pointer' }}
              >
                <X size={20} />
              </button>
            </div>

            <div className="modal-body" style={{ textAlign: 'left' }}>
              {/* Order Info grid */}
              <div className="order-details-info-grid">
                <div>
                  <div className="order-details-info-label">Customer Name</div>
                  <div className="order-details-info-value">{selectedOrder.customerName}</div>
                </div>
                <div>
                  <div className="order-details-info-label">Phone Number</div>
                  <div className="order-details-info-value">{selectedOrder.phoneNumber}</div>
                </div>
                <div>
                  <div className="order-details-info-label">Assigned Table</div>
                  <div className="order-details-info-value">Table {selectedOrder.tableNumber}</div>
                </div>
                <div>
                  <div className="order-details-info-label">Order Status</div>
                  <div>
                    <span className={`badge ${getStatusBadgeClass(selectedOrder.status)}`}>
                      {selectedOrder.status}
                    </span>
                  </div>
                </div>
              </div>

              {/* Items List */}
              <h3 style={{ fontSize: '1.05rem', fontFamily: 'Outfit', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', marginTop: '1.5rem' }}>
                Items List
              </h3>
              <div className="order-details-items">
                {selectedOrder.items?.map((item, idx) => (
                  <div key={idx} className="order-details-item">
                    <span className="order-details-item-name">
                      {item.productName} <span className="order-details-item-qty">x{item.quantity}</span>
                    </span>
                    <span className="order-details-item-price">${item.totalPrice}</span>
                  </div>
                ))}
              </div>

              <div className="order-details-divider"></div>
              
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', fontSize: '1.1rem', marginBottom: '1rem' }}>
                <span>Total Amount</span>
                <span style={{ color: 'var(--primary)' }}>${selectedOrder.totalAmount}</span>
              </div>
            </div>

            <div className="modal-footer">
              <button className="btn btn-secondary btn-sm" onClick={closeDetails}>Close</button>
              
              {selectedOrder.status === 'PENDING' && (
                <>
                  <button 
                    className="btn btn-danger btn-sm" 
                    onClick={() => {
                      handleUpdateStatus(selectedOrder.id, 'CANCELLED');
                    }}
                  >
                    <X size={14} /> Cancel Order
                  </button>
                  <button 
                    className="btn btn-primary btn-sm" 
                    onClick={() => {
                      handleUpdateStatus(selectedOrder.id, 'CONFIRMED');
                    }}
                  >
                    <Check size={14} /> Confirm Order
                  </button>
                </>
              )}

              {selectedOrder.status === 'CONFIRMED' && (
                <>
                  <button 
                    className="btn btn-danger btn-sm" 
                    onClick={() => {
                      handleUpdateStatus(selectedOrder.id, 'CANCELLED');
                    }}
                  >
                    <X size={14} /> Cancel Order
                  </button>
                  <button 
                    className="btn btn-primary btn-sm" 
                    style={{ backgroundColor: 'var(--success)' }}
                    onClick={() => {
                      handleUpdateStatus(selectedOrder.id, 'COMPLETED');
                    }}
                  >
                    <Check size={14} /> Mark Served
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
