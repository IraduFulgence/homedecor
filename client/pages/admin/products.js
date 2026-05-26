import { useEffect, useState } from 'react';
import AdminLayout from '../../components/AdminLayout';
import { api, authHeaders } from '../../lib/api';

const EMPTY = { title: '', description: '', price: '', comparePrice: '', category: 'decor', imageUrl: '', stock: '', isFeatured: false };

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');

  const getH = () => authHeaders(localStorage.getItem('homedecor_token'));

  const load = () => {
    const params = new URLSearchParams({ page, limit: 15 });
    if (search) params.set('search', search);
    api.get(`/api/products?${params}`, getH()).then((r) => {
      setProducts(r.data.products || []);
      setTotal(r.data.total || 0);
    }).catch(() => {});
  };

  useEffect(() => { load(); }, [page, search]);

  const openNew = () => { setEditing(null); setForm(EMPTY); setShowForm(true); };
  const openEdit = (p) => { setEditing(p._id); setForm({ ...EMPTY, ...p, price: p.price, comparePrice: p.comparePrice || '', stock: p.stock }); setShowForm(true); };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, price: Number(form.price), stock: Number(form.stock), comparePrice: form.comparePrice ? Number(form.comparePrice) : undefined };
      if (editing) await api.put(`/api/products/${editing}`, payload, getH());
      else await api.post('/api/products', payload, getH());
      setShowForm(false);
      load();
    } catch (err) {
      alert(err.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Deactivate this product?')) return;
    await api.delete(`/api/products/${id}`, getH());
    load();
  };

  const set = (f) => (e) => setForm({ ...form, [f]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  return (
    <AdminLayout title="Products">
      <div className="admin-section-header">
        <div className="search-form">
          <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search products…" className="search-input" />
        </div>
        <button onClick={openNew} className="btn-admin-primary">+ Add Product</button>
      </div>

      {showForm && (
        <div className="modal-overlay">
          <div className="modal">
            <h2>{editing ? 'Edit Product' : 'New Product'}</h2>
            <form onSubmit={handleSave} className="admin-form">
              <div className="form-row">
                <label>Title<input value={form.title} onChange={set('title')} required /></label>
                <label>Category
                  <select value={form.category} onChange={set('category')}>
                    {['furniture','art','lighting','textiles','plants','accessories','decor'].map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </label>
              </div>
              <label>Description<textarea value={form.description} onChange={set('description')} rows={3} required /></label>
              <div className="form-row">
                <label>Price ($)<input type="number" min="0" step="0.01" value={form.price} onChange={set('price')} required /></label>
                <label>Compare Price ($)<input type="number" min="0" step="0.01" value={form.comparePrice} onChange={set('comparePrice')} /></label>
                <label>Stock<input type="number" min="0" value={form.stock} onChange={set('stock')} /></label>
              </div>
              <label>Image URL<input value={form.imageUrl} onChange={set('imageUrl')} /></label>
              <label className="checkbox-label">
                <input type="checkbox" checked={form.isFeatured} onChange={set('isFeatured')} />
                Featured product
              </label>
              <div className="form-actions">
                <button type="button" onClick={() => setShowForm(false)} className="btn-cancel">Cancel</button>
                <button type="submit" className="btn-admin-primary" disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead><tr><th>Image</th><th>Title</th><th>Category</th><th>Price</th><th>Stock</th><th>Featured</th><th>Actions</th></tr></thead>
          <tbody>
            {products.map((p) => (
              <tr key={p._id}>
                <td><img src={p.imageUrl} alt={p.title} className="table-thumb" /></td>
                <td>{p.title}</td>
                <td>{p.category}</td>
                <td>${p.price.toFixed(2)}</td>
                <td className={p.stock <= 5 ? 'text-danger' : ''}>{p.stock}</td>
                <td>{p.isFeatured ? '✓' : '—'}</td>
                <td className="table-actions">
                  <button onClick={() => openEdit(p)} className="btn-edit">Edit</button>
                  <button onClick={() => handleDelete(p._id)} className="btn-delete">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="pagination">
        <button disabled={page === 1} onClick={() => setPage(page - 1)}>← Prev</button>
        <span>{total} total products</span>
        <button disabled={products.length < 15} onClick={() => setPage(page + 1)}>Next →</button>
      </div>
    </AdminLayout>
  );
}
