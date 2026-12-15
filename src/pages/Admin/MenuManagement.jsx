import { useState, useEffect } from 'react';
import { 
  Utensils, 
  Layers, 
  Plus, 
  Edit2, 
  Trash2, 
  RefreshCw, 
  X, 
  Check, 
  Eye, 
  EyeOff 
} from 'lucide-react';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';

export default function MenuManagement() {
  const { showToast } = useToast();
  
  // Tab states: 'products' or 'categories'
  const [activeTab, setActiveTab] = useState('products');
  
  // Data lists states
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal open states
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  
  // Edit mode targets
  const [editingProduct, setEditingProduct] = useState(null);
  const [editingCategory, setEditingCategory] = useState(null);

  // Form states - Products
  const [productName, setProductName] = useState('');
  const [productPrice, setProductPrice] = useState('');
  const [productImageUrl, setProductImageUrl] = useState('');
  const [productAvailable, setProductAvailable] = useState(true);
  const [productCategoryId, setProductCategoryId] = useState('');

  // Form states - Categories
  const [categoryName, setCategoryName] = useState('');

  const fetchMenuData = async () => {
    setLoading(true);
    try {
      const [prodData, catData] = await Promise.all([
        api.products.getAll(),
        api.categories.getAll()
      ]);
      setProducts(prodData || []);
      setCategories(catData || []);
    } catch (err) {
      console.error(err);
      showToast('Failed to load menu parameters', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMenuData();
  }, []);

  // Product submit (create or update)
  const handleProductSubmit = async (e) => {
    e.preventDefault();
    if (!productName || !productPrice || !productCategoryId) {
      showToast('Please fill all required fields', 'error');
      return;
    }

    const priceNum = parseFloat(productPrice);
    if (isNaN(priceNum) || priceNum <= 0) {
      showToast('Price must be a valid number greater than 0', 'error');
      return;
    }

    const productPayload = {
      name: productName,
      price: Math.round(priceNum), // Assuming price is Long in backend
      imageUrl: productImageUrl || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&auto=format&fit=crop&q=60',
      available: productAvailable,
      categoryId: parseInt(productCategoryId)
    };

    try {
      if (editingProduct) {
        await api.products.update(editingProduct.id, productPayload);
        showToast(`Product "${productName}" updated successfully`);
      } else {
        await api.products.create(productPayload);
        showToast(`Product "${productName}" added successfully`);
      }
      closeProductModal();
      fetchMenuData();
    } catch (err) {
      console.error(err);
      showToast(err.message || 'Product action failed', 'error');
    }
  };

  // Category submit (create or update)
  const handleCategorySubmit = async (e) => {
    e.preventDefault();
    if (!categoryName) {
      showToast('Category name is required', 'error');
      return;
    }

    try {
      if (editingCategory) {
        await api.categories.update(editingCategory.id, categoryName);
        showToast(`Category updated to "${categoryName}"`);
      } else {
        await api.categories.create(categoryName);
        showToast(`Category "${categoryName}" created successfully`);
      }
      closeCategoryModal();
      fetchMenuData();
    } catch (err) {
      console.error(err);
      showToast(err.message || 'Category action failed', 'error');
    }
  };

  // Delete product
  const handleDeleteProduct = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete "${name}"?`)) return;
    try {
      await api.products.delete(id);
      showToast(`Deleted product "${name}"`);
      setProducts(prev => prev.filter(p => p.id !== id));
    } catch (err) {
      console.error(err);
      showToast(err.message || 'Failed to delete product', 'error');
    }
  };

  // Delete category
  const handleDeleteCategory = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete category "${name}"? This might impact products under it.`)) return;
    try {
      await api.categories.delete(id);
      showToast(`Deleted category "${name}"`);
      setCategories(prev => prev.filter(c => c.id !== id));
    } catch (err) {
      console.error(err);
      showToast(err.message || 'Failed to delete category', 'error');
    }
  };

  // Toggle availability state directly
  const handleToggleAvailability = async (product) => {
    const updatedPayload = {
      name: product.name,
      price: product.price,
      imageUrl: product.imageUrl,
      available: !product.available,
      categoryId: product.categoryId
    };
    try {
      await api.products.update(product.id, updatedPayload);
      showToast(`${product.name} is now ${!product.available ? 'AVAILABLE' : 'UNAVAILABLE'}`);
      setProducts(prev => 
        prev.map(p => p.id === product.id ? { ...p, available: !product.available } : p)
      );
    } catch (err) {
      console.error(err);
      showToast('Failed to change product status', 'error');
    }
  };

  // Modal control helpers
  const openAddProduct = () => {
    setEditingProduct(null);
    setProductName('');
    setProductPrice('');
    setProductImageUrl('');
    setProductAvailable(true);
    setProductCategoryId(categories[0]?.id?.toString() || '');
    setIsProductModalOpen(true);
  };

  const openEditProduct = (product) => {
    setEditingProduct(product);
    setProductName(product.name);
    setProductPrice(product.price.toString());
    setProductImageUrl(product.imageUrl || '');
    setProductAvailable(product.available);
    setProductCategoryId(product.categoryId?.toString() || '');
    setIsProductModalOpen(true);
  };

  const closeProductModal = () => {
    setEditingProduct(null);
    setIsProductModalOpen(false);
  };

  const openAddCategory = () => {
    setEditingCategory(null);
    setCategoryName('');
    setIsCategoryModalOpen(true);
  };

  const openEditCategory = (category) => {
    setEditingCategory(category);
    setCategoryName(category.name);
    setIsCategoryModalOpen(true);
  };

  const closeCategoryModal = () => {
    setEditingCategory(null);
    setIsCategoryModalOpen(false);
  };

  if (loading && products.length === 0) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '80vh' }}>
        <RefreshCw size={36} className="logo-icon spin" style={{ animation: 'spin 2s linear infinite' }} />
        <h3 style={{ marginTop: '1rem', fontFamily: 'Outfit, sans-serif' }}>Loading Menu Manager...</h3>
      </div>
    );
  }

  return (
    <div>
      {/* Header bar */}
      <div className="topbar">
        <div className="topbar-title">
          <h1 style={{ fontFamily: 'Outfit' }}>Menu Management</h1>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Add, edit, or remove categories and menu dishes.</p>
        </div>

        <div style={{ display: 'flex', gap: '1rem' }}>
          {activeTab === 'products' ? (
            <button className="btn btn-primary btn-sm" onClick={openAddProduct}>
              <Plus size={16} /> Add Product
            </button>
          ) : (
            <button className="btn btn-primary btn-sm" onClick={openAddCategory}>
              <Plus size={16} /> Add Category
            </button>
          )}
          <button className="btn btn-secondary btn-sm" onClick={fetchMenuData}>
            <RefreshCw size={16} /> Refresh
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '1rem', borderBottom: '1px solid var(--border-color)', marginBottom: '2rem' }}>
        <button 
          className="btn"
          onClick={() => setActiveTab('products')}
          style={{
            background: 'none',
            border: 'none',
            borderBottom: activeTab === 'products' ? '2px solid var(--primary)' : 'none',
            color: activeTab === 'products' ? 'var(--primary)' : 'var(--text-secondary)',
            borderRadius: 0,
            padding: '0.75rem 1rem'
          }}
        >
          <Utensils size={16} /> Products ({products.length})
        </button>
        <button 
          className="btn"
          onClick={() => setActiveTab('categories')}
          style={{
            background: 'none',
            border: 'none',
            borderBottom: activeTab === 'categories' ? '2px solid var(--primary)' : 'none',
            color: activeTab === 'categories' ? 'var(--primary)' : 'var(--text-secondary)',
            borderRadius: 0,
            padding: '0.75rem 1rem'
          }}
        >
          <Layers size={16} /> Categories ({categories.length})
        </button>
      </div>

      {/* Tab Panels */}
      {activeTab === 'products' ? (
        <div className="table-container">
          {products.length > 0 ? (
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Image</th>
                  <th>Dish Name</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((prod) => (
                  <tr key={prod.id}>
                    <td>
                      <img 
                        src={prod.imageUrl || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=100&auto=format&fit=crop&q=60'} 
                        alt={prod.name}
                        style={{ width: '45px', height: '45px', objectFit: 'cover', borderRadius: '6px' }}
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=100&auto=format&fit=crop&q=60';
                        }}
                      />
                    </td>
                    <td style={{ fontWeight: 600 }}>{prod.name}</td>
                    <td>{prod.categoryName}</td>
                    <td style={{ color: 'var(--primary)', fontWeight: 'bold' }}>${prod.price}</td>
                    <td>
                      <button 
                        onClick={() => handleToggleAvailability(prod)}
                        style={{ background: 'none', border: 'none', cursor: 'pointer' }}
                      >
                        {prod.available ? (
                          <span className="badge badge-success" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                            <Eye size={12} /> Available
                          </span>
                        ) : (
                          <span className="badge badge-danger" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                            <EyeOff size={12} /> Hidden
                          </span>
                        )}
                      </button>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '0.5rem' }}>
                        <button className="btn btn-secondary btn-sm" onClick={() => openEditProduct(prod)}>
                          <Edit2 size={14} />
                        </button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDeleteProduct(prod.id, prod.name)}>
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="empty-state">
              <Utensils size={40} className="empty-state-icon" />
              <h4>No products added</h4>
              <p>Get started by creating your first food or beverage item.</p>
            </div>
          )}
        </div>
      ) : (
        /* Categories Tab */
        <div className="table-container" style={{ maxWidth: '600px', margin: '0 auto' }}>
          {categories.length > 0 ? (
            <table className="custom-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Category Name</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((cat) => (
                  <tr key={cat.id}>
                    <td>#{cat.id}</td>
                    <td style={{ fontWeight: 600 }}>{cat.name}</td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '0.5rem' }}>
                        <button className="btn btn-secondary btn-sm" onClick={() => openEditCategory(cat)}>
                          <Edit2 size={14} />
                        </button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDeleteCategory(cat.id, cat.name)}>
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="empty-state">
              <Layers size={40} className="empty-state-icon" />
              <h4>No categories found</h4>
              <p>Add kitchen categories like Starters, Mains, Drinks, or Desserts.</p>
            </div>
          )}
        </div>
      )}

      {/* Product Modal Form */}
      {isProductModalOpen && (
        <div className="modal-overlay" onClick={closeProductModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <form onSubmit={handleProductSubmit}>
              <div className="modal-header">
                <h2 style={{ fontFamily: 'Outfit' }}>{editingProduct ? 'Edit Product' : 'Add New Product'}</h2>
                <button type="button" onClick={closeProductModal} style={{ background: 'none', border: 'none', color: 'var(--text-primary)', cursor: 'pointer' }}>
                  <X size={20} />
                </button>
              </div>

              <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Product Name *</label>
                  <input 
                    type="text" 
                    placeholder="E.g., Margherita Pizza" 
                    className="form-control"
                    value={productName}
                    onChange={(e) => setProductName(e.target.value)}
                    required
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Price ($) *</label>
                    <input 
                      type="number" 
                      placeholder="9.99" 
                      className="form-control"
                      value={productPrice}
                      onChange={(e) => setProductPrice(e.target.value)}
                      required
                    />
                  </div>
                  
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Category *</label>
                    <select 
                      className="form-control"
                      value={productCategoryId}
                      onChange={(e) => setProductCategoryId(e.target.value)}
                      required
                    >
                      <option value="" disabled>Select category</option>
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Image URL</label>
                  <input 
                    type="url" 
                    placeholder="https://example.com/pizza.jpg" 
                    className="form-control"
                    value={productImageUrl}
                    onChange={(e) => setProductImageUrl(e.target.value)}
                  />
                </div>

                <div className="form-group" style={{ marginBottom: 0, display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.5rem' }}>
                  <input 
                    type="checkbox" 
                    id="available" 
                    className="form-checkbox"
                    checked={productAvailable}
                    onChange={(e) => setProductAvailable(e.target.checked)}
                  />
                  <label htmlFor="available" className="form-label" style={{ marginBottom: 0, cursor: 'pointer' }}>
                    Available in menu catalog immediately
                  </label>
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary btn-sm" onClick={closeProductModal}>Cancel</button>
                <button type="submit" className="btn btn-primary btn-sm">Save Product</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Category Modal Form */}
      {isCategoryModalOpen && (
        <div className="modal-overlay" onClick={closeCategoryModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '400px' }}>
            <form onSubmit={handleCategorySubmit}>
              <div className="modal-header">
                <h2 style={{ fontFamily: 'Outfit' }}>{editingCategory ? 'Edit Category' : 'Create Category'}</h2>
                <button type="button" onClick={closeCategoryModal} style={{ background: 'none', border: 'none', color: 'var(--text-primary)', cursor: 'pointer' }}>
                  <X size={20} />
                </button>
              </div>

              <div className="modal-body">
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Category Name *</label>
                  <input 
                    type="text" 
                    placeholder="E.g., Starters, Beverages" 
                    className="form-control"
                    value={categoryName}
                    onChange={(e) => setCategoryName(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary btn-sm" onClick={closeCategoryModal}>Cancel</button>
                <button type="submit" className="btn btn-primary btn-sm">Save Category</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
