import { useState, useEffect } from 'react';
import { api, type Product, type Category, type Grade } from '../api';
import { formatMoney, GRADE_LABELS, CATEGORY_LABELS } from '../utils';
import GradeBadge from '../components/GradeBadge';
import './AdminProducts.css';

export default function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<number | 'new' | null>(null);
  const [formData, setFormData] = useState<Partial<Product>>({});

  useEffect(() => {
    loadProducts();
  }, []);

  async function loadProducts() {
    setLoading(true);
    try {
      const data = await api.getProducts();
      setProducts(data);
    } catch (error) {
      console.error('Failed to load products:', error);
    } finally {
      setLoading(false);
    }
  }

  function startEdit(product?: Product) {
    if (product) {
      setEditing(product.id);
      setFormData(product);
    } else {
      setEditing('new');
      setFormData({ stock: 0, price: 0, battery: null, image: null });
    }
  }

  function cancelEdit() {
    setEditing(null);
    setFormData({});
  }

  async function handleSave() {
    if (formData.category !== 'Accessory' && (formData.battery == null || !Number.isInteger(formData.battery) || formData.battery < 0 || formData.battery > 100)) {
      alert('Battery percentage must be an integer from 0 to 100');
      return;
    }
    try {
      if (editing === 'new') {
        await api.createProduct(formData as Omit<Product, 'id'>);
      } else if (typeof editing === 'number') {
        await api.updateProduct(editing, formData);
      }
      await loadProducts();
      cancelEdit();
    } catch (error: any) {
      alert(error.message || 'Failed to save product');
    }
  }

  async function handleDelete(id: number, name: string) {
    if (!confirm(`Delete "${name}"?`)) return;
    try {
      await api.deleteProduct(id);
      await loadProducts();
    } catch (error: any) {
      alert(error.message || 'Failed to delete product');
    }
  }

  const updateField = <K extends keyof Product>(field: K, value: Product[K]) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  if (loading) return <div className="page"><p className="loading">Loading...</p></div>;

  return (
    <div className="page admin-page">
      <div className="container">
        <div className="admin-header">
          <h1>Manage Products</h1>
          <div className="admin-nav">
            <a href="/admin/products" className="active">Products</a>
            <a href="/admin/orders">Orders</a>
            <a href="/admin/overview">Overview</a>
          </div>
        </div>

        <button className="primary" onClick={() => startEdit()}>
          Add Product
        </button>

        {editing && (
          <div className="edit-panel panel">
            <h2>{editing === 'new' ? 'New Product' : 'Edit Product'}</h2>
            
            <div className="form-grid">
              <div className="form-field">
                <label>Name *</label>
                <input
                  type="text"
                  value={formData.name || ''}
                  onChange={(e) => updateField('name', e.target.value)}
                />
              </div>

              <div className="form-field">
                <label>Category *</label>
                <select
                  value={formData.category || ''}
                  onChange={(e) => {
                    const category = e.target.value as Category;
                    setFormData((prev) => ({ ...prev, category, battery: category === 'Accessory' ? null : prev.battery }));
                  }}
                >
                  <option value="">Select</option>
                  {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
                    <option key={key} value={key}>{label}</option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label>Grade *</label>
                <select
                  value={formData.grade || ''}
                  onChange={(e) => updateField('grade', e.target.value as Grade)}
                >
                  <option value="">Select</option>
                  {Object.entries(GRADE_LABELS).map(([key, label]) => (
                    <option key={key} value={key}>{key} - {label}</option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label>Battery (%)</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="1"
                  disabled={formData.category === 'Accessory'}
                  value={formData.battery ?? ''}
                  onChange={(e) => updateField('battery', e.target.value === '' ? null : Number(e.target.value))}
                />
              </div>

              <div className="form-field">
                <label>Price (VND) *</label>
                <input
                  type="number"
                  min="0"
                  value={formData.price || 0}
                  onChange={(e) => updateField('price', parseInt(e.target.value) || 0)}
                />
              </div>

              <div className="form-field">
                <label>Stock *</label>
                <input
                  type="number"
                  min="0"
                  value={formData.stock || 0}
                  onChange={(e) => updateField('stock', parseInt(e.target.value) || 0)}
                />
              </div>

              <div className="form-field full-width">
                <label>Description *</label>
                <textarea
                  value={formData.description || ''}
                  onChange={(e) => updateField('description', e.target.value)}
                  rows={3}
                />
              </div>

              <div className="form-field full-width">
                <label>Image Path</label>
                <input
                  type="text"
                  value={formData.image || ''}
                  onChange={(e) => updateField('image', e.target.value || null)}
                  placeholder="/images/filename.jpg"
                />
              </div>
            </div>

            <div className="form-actions">
              <button className="primary" onClick={handleSave}>
                Save
              </button>
              <button className="outline" onClick={cancelEdit}>
                Cancel
              </button>
            </div>
          </div>
        )}

        <div className="products-table panel">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Category</th>
                <th>Grade</th>
                <th>Battery</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id}>
                  <td className="mono">{product.id}</td>
                  <td>{product.name}</td>
                  <td>{product.category}</td>
                  <td><GradeBadge grade={product.grade} /></td>
                  <td className="mono">{product.battery !== null ? `${product.battery}%` : '—'}</td>
                  <td className="mono">{formatMoney(product.price)}</td>
                  <td className="mono">{product.stock}</td>
                  <td className="actions">
                    <button className="secondary" onClick={() => startEdit(product)}>
                      Edit
                    </button>
                    <button className="alert" onClick={() => handleDelete(product.id, product.name)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
