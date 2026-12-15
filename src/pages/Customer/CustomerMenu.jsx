import { useState, useEffect } from 'react';
import { ShoppingBag, Search, ClipboardList, RefreshCw, X, Plus, Minus, Check, Clock } from 'lucide-react';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';

export default function CustomerMenu() {
  const { showToast } = useToast();
  
  // App view state: 'menu' or 'track'
  const [activeTab, setActiveTab] = useState('menu');
  
  // Data States
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filter states
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Cart State
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Table selection states
  const [selectedTable, setSelectedTable] = useState(null);
  const [isTableModalOpen, setIsTableModalOpen] = useState(false);

  // Checkout states
  const [customerName, setCustomerName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [submittingOrder, setSubmittingOrder] = useState(false);

  // Active tracking order states
  const [trackingOrderId, setTrackingOrderId] = useState(localStorage.getItem('lastOrderId') || null);
  const [trackingOrder, setTrackingOrder] = useState(null);
  const [loadingTrack, setLoadingTrack] = useState(false);

  // Initial Fetch
  useEffect(() => {
    async function fetchData() {
      try {
        const [prodData, catData, tabData] = await Promise.all([
          api.products.getAll(),
          api.categories.getAll(),
          api.tables.getAll()
        ]);
        
        setProducts(prodData || []);
        setCategories(catData || []);
        
        // Only show AVAILABLE tables for the customer to select
        const availableTabs = (tabData || []).filter(t => t.status === 'AVAILABLE' || t.status === 'Available');
        setTables(availableTabs);

        // Check if there is already a saved table in session
        const savedTableId = sessionStorage.getItem('selectedTableId');
        if (savedTableId && tabData) {
          const found = tabData.find(t => t.id === parseInt(savedTableId));
          if (found) setSelectedTable(found);
        } else {
          setIsTableModalOpen(true);
        }
      } catch (err) {
        console.error('Fetch Error:', err);
        showToast('Failed to load menu details. Is the server running?', 'error');
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [showToast]);

  // Fetch tracking order details if ID exists
  useEffect(() => {
    if (!trackingOrderId) return;

    async function fetchOrder() {
      setLoadingTrack(true);
      try {
        const orderData = await api.orders.getById(trackingOrderId);
        setTrackingOrder(orderData);
      } catch (err) {
        console.error('Tracking Error:', err);
        // Clear order if not found
        localStorage.removeItem('lastOrderId');
        setTrackingOrderId(null);
      } finally {
        setLoadingTrack(false);
      }
    }

    fetchOrder();
    
    // Auto refresh status every 20 seconds
    const interval = setInterval(fetchOrder, 20000);
    return () => clearInterval(interval);
  }, [trackingOrderId]);

  // Cart operations
  const addToCart = (product) => {
    setCart((prev) => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) {
        return prev.map(item => 
          item.product.id === product.id 
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
    showToast(`Added ${product.name} to cart`);
  };

  const updateQuantity = (productId, amount) => {
    setCart((prev) => {
      const existing = prev.find(item => item.product.id === productId);
      if (!existing) return prev;
      
      const newQty = existing.quantity + amount;
      if (newQty <= 0) {
        return prev.filter(item => item.product.id !== productId);
      }
      return prev.map(item => 
        item.product.id === productId ? { ...item, quantity: newQty } : item
      );
    });
  };

  const getCartTotal = () => {
    return cart.reduce((total, item) => total + (item.product.price * item.quantity), 0);
  };

  const getCartItemsCount = () => {
    return cart.reduce((count, item) => count + item.quantity, 0);
  };

  // Filter products
  const filteredProducts = products.filter(product => {
    // Only display available products to customer
    if (!product.available) return false;
    
    const matchesCategory = selectedCategory === 'all' || product.categoryId === parseInt(selectedCategory);
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  // Table selection
  const handleSelectTable = (table) => {
    setSelectedTable(table);
    sessionStorage.setItem('selectedTableId', table.id);
    setIsTableModalOpen(false);
    showToast(`You selected Table ${table.tableNumber}`);
  };

  // Submit Order
  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (!selectedTable) {
      setIsTableModalOpen(true);
      showToast('Please select a table number first', 'error');
      return;
    }
    if (cart.length === 0) {
      showToast('Your cart is empty', 'error');
      return;
    }
    if (!customerName || !phoneNumber) {
      showToast('Please fill in your name and phone number', 'error');
      return;
    }

    setSubmittingOrder(true);
    try {
      const orderItems = cart.map(item => ({
        productId: item.product.id,
        quantity: item.quantity
      }));

      const orderPayload = {
        customerName,
        phoneNumber,
        tableId: selectedTable.id,
        items: orderItems
      };

      const submittedOrder = await api.orders.create(orderPayload);
      showToast('Order placed successfully!', 'success');
      
      // Save order for tracking
      localStorage.setItem('lastOrderId', submittedOrder.id);
      setTrackingOrderId(submittedOrder.id);
      setTrackingOrder(submittedOrder);
      
      // Reset cart and checkout states
      setCart([]);
      setIsCartOpen(false);
      
      // Navigate to tracking
      setActiveTab('track');
    } catch (err) {
      console.error(err);
      showToast(err.message || 'Failed to place order', 'error');
    } finally {
      setSubmittingOrder(false);
    }
  };

  // Helper for Order Status Badge Class
  const getStatusBadgeClass = (status) => {
    switch (status?.toUpperCase()) {
      case 'PENDING': return 'badge-warning';
      case 'CONFIRMED': return 'badge-info';
      case 'COMPLETED': return 'badge-success';
      case 'CANCELLED': return 'badge-danger';
      default: return 'badge-secondary';
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '80vh' }}>
        <RefreshCw className="logo-icon" size={48} style={{ animation: 'spin 2s linear infinite' }} />
        <h3 style={{ marginTop: '1.5rem', fontFamily: 'Outfit, sans-serif' }}>Preparing Menu...</h3>
      </div>
    );
  }

  return (
    <div>
      {/* Customer Header */}
      <nav className="customer-navbar">
        <div className="container nav-container">
          <div className="nav-logo">
            <ShoppingBag className="logo-icon" size={28} />
            Quick<span>Serve</span>
          </div>

          <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
            {selectedTable ? (
              <button 
                className="btn btn-secondary btn-sm"
                onClick={() => setIsTableModalOpen(true)}
              >
                Table {selectedTable.tableNumber} (Change)
              </button>
            ) : (
              <button 
                className="btn btn-primary btn-sm"
                onClick={() => setIsTableModalOpen(true)}
              >
                Select Table
              </button>
            )}

            <div className="nav-actions">
              <button 
                className={`btn btn-secondary btn-sm ${activeTab === 'menu' ? 'active' : ''}`}
                onClick={() => setActiveTab('menu')}
                style={{ borderColor: activeTab === 'menu' ? 'var(--primary)' : '' }}
              >
                Menu
              </button>
              
              {trackingOrderId && (
                <button 
                  className={`btn btn-secondary btn-sm ${activeTab === 'track' ? 'active' : ''}`}
                  onClick={() => setActiveTab('track')}
                  style={{ borderColor: activeTab === 'track' ? 'var(--primary)' : '' }}
                >
                  Track Order
                </button>
              )}

              <div className="cart-trigger" onClick={() => setIsCartOpen(true)}>
                <ShoppingBag size={24} color="var(--text-primary)" />
                {getCartItemsCount() > 0 && (
                  <span className="cart-badge">{getCartItemsCount()}</span>
                )}
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="container" style={{ padding: '2rem 1.5rem', minHeight: 'calc(100vh - 80px)' }}>
        
        {activeTab === 'menu' ? (
          <div>
            {/* Category Pills & Search */}
            <div className="search-filter-bar" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
              <ul className="category-pills" style={{ marginBottom: 0 }}>
                <li 
                  className={`category-pill ${selectedCategory === 'all' ? 'active' : ''}`}
                  onClick={() => setSelectedCategory('all')}
                >
                  All Items
                </li>
                {categories.map((cat) => (
                  <li 
                    key={cat.id} 
                    className={`category-pill ${selectedCategory === cat.id.toString() ? 'active' : ''}`}
                    onClick={() => setSelectedCategory(cat.id.toString())}
                  >
                    {cat.name}
                  </li>
                ))}
              </ul>

              <div className="search-input-wrapper">
                <Search className="search-icon" size={18} />
                <input 
                  type="text" 
                  placeholder="Search dishes..." 
                  className="form-control"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>

            {/* Menu Items Grid */}
            {filteredProducts.length > 0 ? (
              <div className="product-grid">
                {filteredProducts.map((prod) => (
                  <div key={prod.id} className="card product-card card-glow">
                    <div className="product-image-container">
                      <img 
                        src={prod.imageUrl || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&auto=format&fit=crop&q=60'} 
                        alt={prod.name}
                        className="product-image"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&auto=format&fit=crop&q=60';
                        }}
                      />
                      <span className="badge badge-success product-badge">Fresh</span>
                    </div>

                    <div className="product-info">
                      <h3 className="product-title">{prod.name}</h3>
                      <span className="product-category">{prod.categoryName}</span>
                      
                      <div className="product-price-row">
                        <span className="product-price">${prod.price}</span>
                        <button 
                          className="btn btn-primary btn-sm"
                          onClick={() => addToCart(prod)}
                        >
                          <Plus size={16} /> Add to Cart
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state card">
                <ShoppingBag className="empty-state-icon" size={48} />
                <h3>No items found</h3>
                <p>Try searching for something else or browse another category.</p>
              </div>
            )}
          </div>
        ) : (
          /* Track Order Tab */
          <div style={{ maxWidth: '600px', margin: '0 auto' }}>
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>
                <h2 style={{ fontFamily: 'Outfit' }}>Active Order Status</h2>
                <button 
                  className="btn btn-secondary btn-sm"
                  onClick={async () => {
                    setLoadingTrack(true);
                    try {
                      const orderData = await api.orders.getById(trackingOrderId);
                      setTrackingOrder(orderData);
                      showToast('Status refreshed!');
                    } catch (err) {
                      showToast('Failed to refresh order status', 'error');
                    } finally {
                      setLoadingTrack(false);
                    }
                  }}
                  disabled={loadingTrack}
                >
                  <RefreshCw size={16} className={loadingTrack ? 'spin' : ''} /> Refresh
                </button>
              </div>

              {trackingOrder ? (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                    <div style={{ textAlign: 'left' }}>
                      <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>ORDER ID</span>
                      <h3 style={{ fontSize: '1.25rem' }}>#{trackingOrder.id}</h3>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>STATUS</span>
                      <div>
                        <span className={`badge ${getStatusBadgeClass(trackingOrder.status)}`}>
                          {trackingOrder.status}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Status Progress Visualizer */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', position: 'relative', marginBottom: '3rem', padding: '0 1rem' }}>
                    {/* Progress Bar Line */}
                    <div style={{
                      position: 'absolute',
                      top: '15px',
                      left: '10%',
                      right: '10%',
                      height: '2px',
                      backgroundColor: 'var(--border-color)',
                      zIndex: 1
                    }}></div>
                    
                    {/* Active Progress Filler Line */}
                    <div style={{
                      position: 'absolute',
                      top: '15px',
                      left: '10%',
                      width: 
                        trackingOrder.status === 'PENDING' ? '0%' :
                        trackingOrder.status === 'CONFIRMED' ? '50%' :
                        trackingOrder.status === 'COMPLETED' ? '100%' : '0%',
                      height: '2px',
                      backgroundColor: 'var(--primary)',
                      zIndex: 1,
                      transition: 'width 0.5s ease'
                    }}></div>

                    {/* Step 1: Placed */}
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: 2 }}>
                      <div style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '50%',
                        backgroundColor: 'var(--primary)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'white',
                        boxShadow: 'var(--shadow-glow)'
                      }}>
                        <Clock size={16} />
                      </div>
                      <span style={{ fontSize: '0.8rem', marginTop: '0.5rem', fontWeight: 600, color: 'var(--text-primary)' }}>Placed</span>
                    </div>

                    {/* Step 2: Confirmed */}
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: 2 }}>
                      <div style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '50%',
                        backgroundColor: (trackingOrder.status === 'CONFIRMED' || trackingOrder.status === 'COMPLETED') ? 'var(--primary)' : 'var(--bg-card)',
                        border: '1px solid var(--border-color)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: (trackingOrder.status === 'CONFIRMED' || trackingOrder.status === 'COMPLETED') ? 'white' : 'var(--text-muted)'
                      }}>
                        <Check size={16} />
                      </div>
                      <span style={{ 
                        fontSize: '0.8rem', 
                        marginTop: '0.5rem', 
                        fontWeight: 600, 
                        color: (trackingOrder.status === 'CONFIRMED' || trackingOrder.status === 'COMPLETED') ? 'var(--text-primary)' : 'var(--text-muted)'
                      }}>Kitchen</span>
                    </div>

                    {/* Step 3: Served */}
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: 2 }}>
                      <div style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '50%',
                        backgroundColor: trackingOrder.status === 'COMPLETED' ? 'var(--success)' : 'var(--bg-card)',
                        border: '1px solid var(--border-color)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: trackingOrder.status === 'COMPLETED' ? 'white' : 'var(--text-muted)'
                      }}>
                        <Check size={16} />
                      </div>
                      <span style={{ 
                        fontSize: '0.8rem', 
                        marginTop: '0.5rem', 
                        fontWeight: 600, 
                        color: trackingOrder.status === 'COMPLETED' ? 'var(--success)' : 'var(--text-muted)'
                      }}>Served</span>
                    </div>
                  </div>

                  {/* Summary of Items */}
                  <div style={{ textAlign: 'left', marginTop: '2rem' }}>
                    <h4 style={{ marginBottom: '1rem', borderBottom: '1px solid rgba(51, 65, 85, 0.4)', paddingBottom: '0.5rem' }}>Items Ordered</h4>
                    <div className="order-details-items">
                      {trackingOrder.items?.map((item, idx) => (
                        <div key={idx} className="order-details-item">
                          <span className="order-details-item-name">{item.productName} <span className="order-details-item-qty">x{item.quantity}</span></span>
                          <span className="order-details-item-price">${item.totalPrice}</span>
                        </div>
                      ))}
                    </div>
                    
                    <div className="order-details-divider"></div>
                    
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontWeight: 'bold', fontSize: '1.1rem' }}>
                      <span>Total Amount</span>
                      <span style={{ color: 'var(--primary)' }}>${trackingOrder.totalAmount}</span>
                    </div>
                  </div>

                  <div style={{ marginTop: '2rem', display: 'flex', gap: '1rem' }}>
                    <button 
                      className="btn btn-secondary" 
                      style={{ flexGrow: 1 }}
                      onClick={() => setActiveTab('menu')}
                    >
                      Order More Items
                    </button>
                    {trackingOrder.status === 'COMPLETED' && (
                      <button 
                        className="btn btn-primary"
                        onClick={() => {
                          localStorage.removeItem('lastOrderId');
                          setTrackingOrderId(null);
                          setTrackingOrder(null);
                          setActiveTab('menu');
                          showToast('Cleared tracking order. Ready for new order.');
                        }}
                      >
                        New Session
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <div className="empty-state">
                  <ClipboardList className="empty-state-icon" size={48} />
                  <h3>No order tracking details</h3>
                  <p>Place an order to see live updates from the kitchen.</p>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Cart Drawer */}
      <div className={`cart-overlay ${isCartOpen ? 'open' : ''}`} onClick={() => setIsCartOpen(false)}></div>
      <div className={`cart-drawer ${isCartOpen ? 'open' : ''}`}>
        <div className="cart-header">
          <h2 style={{ fontFamily: 'Outfit', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <ShoppingBag size={24} color="var(--primary)" /> Your Cart
          </h2>
          <button 
            onClick={() => setIsCartOpen(false)}
            style={{ background: 'none', border: 'none', color: 'var(--text-primary)', cursor: 'pointer' }}
          >
            <X size={24} />
          </button>
        </div>

        <div className="cart-items">
          {cart.length > 0 ? (
            cart.map((item) => (
              <div key={item.product.id} className="cart-item">
                <img 
                  src={item.product.imageUrl || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=100&auto=format&fit=crop&q=60'} 
                  alt={item.product.name}
                  className="cart-item-image"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=100&auto=format&fit=crop&q=60';
                  }}
                />
                <div className="cart-item-info">
                  <h4 className="cart-item-name">{item.product.name}</h4>
                  <span className="cart-item-price">${item.product.price}</span>
                  
                  <div className="cart-item-quantity">
                    <button className="qty-btn" onClick={() => updateQuantity(item.product.id, -1)}><Minus size={12} /></button>
                    <span>{item.quantity}</span>
                    <button className="qty-btn" onClick={() => updateQuantity(item.product.id, 1)}><Plus size={12} /></button>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="empty-state" style={{ height: '100%', justifyContent: 'center' }}>
              <ShoppingBag size={48} className="empty-state-icon" />
              <h3>Your cart is empty</h3>
              <p>Add delicious items from our menu.</p>
            </div>
          )}
        </div>

        {cart.length > 0 && (
          <div className="cart-footer">
            <div className="cart-summary-row">
              <span className="cart-total-label">Subtotal</span>
              <span className="cart-total-value">${getCartTotal()}</span>
            </div>

            {/* Checkout Form */}
            <form onSubmit={handlePlaceOrder} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '1.5rem' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <input 
                  type="text" 
                  placeholder="Your Name" 
                  className="form-control"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  required
                />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <input 
                  type="tel" 
                  placeholder="Phone Number" 
                  className="form-control"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  required
                />
              </div>

              <button 
                type="submit" 
                className="btn btn-primary"
                style={{ width: '100%', marginTop: '0.75rem' }}
                disabled={submittingOrder}
              >
                {submittingOrder ? 'Submitting Order...' : `Place Order (Table ${selectedTable ? selectedTable.tableNumber : '?'})`}
              </button>
            </form>
          </div>
        )}
      </div>

      {/* Table Selection Modal */}
      {isTableModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '450px' }}>
            <div className="modal-header">
              <h2 style={{ fontFamily: 'Outfit' }}>Welcome to QuickServe</h2>
            </div>
            <div className="modal-body" style={{ textAlign: 'left' }}>
              <p style={{ marginBottom: '1.25rem' }}>Please select your table number to browse the menu and place your order:</p>
              
              {tables.length > 0 ? (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
                  {tables.map((t) => (
                    <button
                      key={t.id}
                      className="btn btn-secondary"
                      onClick={() => handleSelectTable(t)}
                      style={{
                        padding: '1.25rem 0',
                        fontSize: '1.2rem',
                        fontWeight: 'bold',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '0.25rem'
                      }}
                    >
                      <span style={{ fontSize: '0.75rem', fontWeight: 500, color: 'var(--text-muted)' }}>TABLE</span>
                      {t.tableNumber}
                    </button>
                  ))}
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '1rem 0' }}>
                  <p style={{ color: 'var(--warning)', fontWeight: 600, marginBottom: '1rem' }}>No tables are currently marked as AVAILABLE.</p>
                  <p style={{ fontSize: '0.9rem' }}>If you are setting up, log into the Admin portal to register tables.</p>
                  <button 
                    className="btn btn-primary btn-sm"
                    style={{ marginTop: '1rem' }}
                    onClick={() => {
                      // Workaround: allow manual typing if no tables exist in database
                      const dummyTable = { id: 1, tableNumber: '1' };
                      handleSelectTable(dummyTable);
                      showToast('Assigned to Table 1 (Fallback Mode)', 'warning');
                    }}
                  >
                    Select Table 1 (Fallback)
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
