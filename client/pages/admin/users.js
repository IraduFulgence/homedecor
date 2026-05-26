import { useEffect, useState } from 'react';
import AdminLayout from '../../components/AdminLayout';
import { api, authHeaders } from '../../lib/api';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');

  const getH = () => authHeaders(localStorage.getItem('homedecor_token'));

  const load = () => {
    const params = new URLSearchParams({ page, limit: 20 });
    if (search) params.set('search', search);
    api.get(`/api/admin/users?${params}`, getH())
      .then((r) => { setUsers(r.data.users || []); setTotal(r.data.total || 0); })
      .catch(() => {});
  };

  useEffect(() => { load(); }, [page, search]);

  return (
    <AdminLayout title="Users">
      <div className="admin-section-header">
        <div className="search-form">
          <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search users…" className="search-input" />
        </div>
        <span>{total} total users</span>
      </div>
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Role</th><th>Joined</th></tr></thead>
          <tbody>
            {users.map((u) => (
              <tr key={u._id}>
                <td>{u.name}</td>
                <td>{u.email}</td>
                <td>{u.phone || '—'}</td>
                <td><span className={`role-badge role-${u.role}`}>{u.role}</span></td>
                <td>{new Date(u.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="pagination">
        <button disabled={page === 1} onClick={() => setPage(page - 1)}>← Prev</button>
        <span>Page {page}</span>
        <button disabled={users.length < 20} onClick={() => setPage(page + 1)}>Next →</button>
      </div>
    </AdminLayout>
  );
}
