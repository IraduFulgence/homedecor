import { useEffect, useState } from 'react';
import AdminLayout from '../../components/AdminLayout';
import { api, authHeaders } from '../../lib/api';

const EMPTY = { name: '', description: '', date: '', location: '', price: '', maxAttendees: 50, category: 'workshop', imageUrl: '' };

export default function AdminEvents() {
  const [events, setEvents] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  const getH = () => authHeaders(localStorage.getItem('homedecor_token'));

  const load = () => {
    api.get('/api/events', getH()).then((r) => setEvents(r.data || [])).catch(() => {});
  };

  useEffect(() => { load(); }, []);

  const openNew = () => { setEditing(null); setForm(EMPTY); setShowForm(true); };
  const openEdit = (ev) => {
    setEditing(ev._id);
    const d = new Date(ev.date);
    const dateLocal = d.toISOString().slice(0, 16);
    setForm({ ...EMPTY, ...ev, date: dateLocal, price: ev.price, maxAttendees: ev.maxAttendees });
    setShowForm(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, price: Number(form.price), maxAttendees: Number(form.maxAttendees) };
      if (editing) await api.put(`/api/events/${editing}`, payload, getH());
      else await api.post('/api/events', payload, getH());
      setShowForm(false);
      load();
    } catch (err) {
      alert(err.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Deactivate this event?')) return;
    await api.delete(`/api/events/${id}`, getH());
    load();
  };

  const set = (f) => (e) => setForm({ ...form, [f]: e.target.value });

  return (
    <AdminLayout title="Events">
      <div className="admin-section-header">
        <span>{events.length} events</span>
        <button onClick={openNew} className="btn-admin-primary">+ New Event</button>
      </div>

      {showForm && (
        <div className="modal-overlay">
          <div className="modal modal-lg">
            <h2>{editing ? 'Edit Event' : 'New Event'}</h2>
            <form onSubmit={handleSave} className="admin-form">
              <div className="form-row">
                <label>Event Name<input value={form.name} onChange={set('name')} required /></label>
                <label>Category
                  <select value={form.category} onChange={set('category')}>
                    {['workshop','exhibition','masterclass','networking','other'].map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </label>
              </div>
              <label>Description<textarea value={form.description} onChange={set('description')} rows={3} required /></label>
              <div className="form-row">
                <label>Date & Time<input type="datetime-local" value={form.date} onChange={set('date')} required /></label>
                <label>Location<input value={form.location} onChange={set('location')} required /></label>
              </div>
              <div className="form-row">
                <label>Price ($)<input type="number" min="0" step="0.01" value={form.price} onChange={set('price')} required /></label>
                <label>Max Attendees<input type="number" min="1" value={form.maxAttendees} onChange={set('maxAttendees')} /></label>
              </div>
              <label>Image URL<input value={form.imageUrl} onChange={set('imageUrl')} /></label>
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
          <thead><tr><th>Name</th><th>Category</th><th>Date</th><th>Location</th><th>Price</th><th>Seats</th><th>Actions</th></tr></thead>
          <tbody>
            {events.map((ev) => (
              <tr key={ev._id}>
                <td>{ev.name}</td>
                <td>{ev.category}</td>
                <td>{new Date(ev.date).toLocaleDateString()}</td>
                <td>{ev.location}</td>
                <td>${ev.price?.toFixed(2)}</td>
                <td>{ev.seatsUsed || 0}/{ev.maxAttendees}</td>
                <td className="table-actions">
                  <button onClick={() => openEdit(ev)} className="btn-edit">Edit</button>
                  <button onClick={() => handleDelete(ev._id)} className="btn-delete">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminLayout>
  );
}
