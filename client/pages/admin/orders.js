import { useEffect, useState } from 'react';
import AdminLayout from '../../components/AdminLayout';
import { api, authHeaders } from '../../lib/api';

const STATUSES = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const getH = () => authHeaders(localStorage.getItem('homedecor_token'));

  const load = () => {
    setLoading(true);
    const params = new URLSearchParams({ page, limit: 20 });
    if (statusFilter) params.set('status', statusFilter);
    api.get(`/api/orders?${params}`, getH())
      .then((r) => { setOrders(r.data.orders || []); setTotal(r.data.total || 0); })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [page, statusFilter]);

  const updateStatus = async (id, status) => {
    await api.put(`/api/orders/${id}/status`, { status }, getH());
    load();
  };

  return (
    <AdminLayout title="Orders">
      <div className="admin-section-header">
        <div className="filter-tabs">
          <button onClick={() => setStatusFilter('')} className={`cat-tab ${!statusFilter ? 'active' : ''}`}>All</button>
          {STATUSES.map((s) => (
            <button key={s} onClick={() => { setStatusFilter(s); setPage(1); }} className={`cat-tab ${statusFilter === s ? 'active' : ''}`}>
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>
      </div>
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead><tr><th>Order ID</th><th>Customer</th><th>Items</th><th>Total</th><th>Payment</th><th>Status</th><th>Date</th><th>Action</th></tr></thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o._id}>
                <td>#{o._id.slice(-8).toUpperCase()}</td>
                <td>{o.user?.name || o.user?.email || o.guestEmail || 'Guest'}</td>
                <td>{o.items?.length}</td>
                <td>${o.total?.toFixed(2)}</td>
                <td>{o.paymentMethod?.replace(/_/g, ' ')}</td>
                <td><span className={`status-badge status-${o.status}`}>{o.status}</span></td>
                <td>{new Date(o.createdAt).toLocaleDateString()}</td>
                <td>
                  <select value={o.status} onChange={(e) => updateStatus(o._id, e.target.value)} className="status-select">
                    {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="pagination">
        <button disabled={page === 1} onClick={() => setPage(page - 1)}>← Prev</button>
        <span>{total} orders</span>
        <button disabled={orders.length < 20} onClick={() => setPage(page + 1)}>Next →</button>
      </div>
    </AdminLayout>
  );
}
