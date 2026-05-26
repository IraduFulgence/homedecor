import { useEffect, useState } from 'react';
import AdminLayout from '../../components/AdminLayout';
import { api, authHeaders } from '../../lib/api';

export default function AdminBookings() {
  const [bookings, setBookings] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);

  const getH = () => authHeaders(localStorage.getItem('homedecor_token'));

  const load = () => {
    api.get(`/api/bookings?page=${page}&limit=20`, getH())
      .then((r) => { setBookings(r.data.bookings || []); setTotal(r.data.total || 0); })
      .catch(() => {});
  };

  useEffect(() => { load(); }, [page]);

  return (
    <AdminLayout title="General Bookings">
      <div className="admin-section-header">
        <span>{total} total bookings</span>
      </div>
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead><tr><th>Name</th><th>Email</th><th>Session Type</th><th>Date</th><th>Attendees</th><th>Message</th><th>Submitted</th></tr></thead>
          <tbody>
            {bookings.map((b) => (
              <tr key={b._id}>
                <td>{b.customerName}</td>
                <td>{b.customerEmail}</td>
                <td>{b.sessionType}</td>
                <td>{new Date(b.eventDate).toLocaleDateString()}</td>
                <td>{b.attendees}</td>
                <td className="td-message">{b.message || '—'}</td>
                <td>{new Date(b.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="pagination">
        <button disabled={page === 1} onClick={() => setPage(page - 1)}>← Prev</button>
        <span>{total} bookings</span>
        <button disabled={bookings.length < 20} onClick={() => setPage(page + 1)}>Next →</button>
      </div>
    </AdminLayout>
  );
}
