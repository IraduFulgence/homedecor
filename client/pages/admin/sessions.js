import { useEffect, useState } from 'react';
import AdminLayout from '../../components/AdminLayout';
import { api, authHeaders } from '../../lib/api';

const EMPTY = { title: '', description: '', instructor: '', sessionType: 'decor styling', date: '', durationMinutes: 90, location: '', price: '', maxSeats: 10, imageUrl: '' };

export default function AdminSessions() {
  const [sessions, setSessions] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [expanded, setExpanded] = useState(null);
  const [saving, setSaving] = useState(false);

  const getH = () => authHeaders(localStorage.getItem('homedecor_token'));

  const load = () => {
    api.get('/api/sessions', getH()).then((r) => setSessions(r.data || [])).catch(() => {});
  };

  useEffect(() => { load(); }, []);

  const openNew = () => { setEditing(null); setForm(EMPTY); setShowForm(true); };
  const openEdit = (s) => {
    setEditing(s._id);
    const d = new Date(s.date);
    const dateLocal = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}T${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;
    setForm({ ...EMPTY, ...s, date: dateLocal, price: s.price, maxSeats: s.maxSeats, durationMinutes: s.durationMinutes });
    setShowForm(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, price: Number(form.price), maxSeats: Number(form.maxSeats), durationMinutes: Number(form.durationMinutes) };
      if (editing) await api.put(`/api/sessions/${editing}`, payload, getH());
      else await api.post('/api/sessions', payload, getH());
      setShowForm(false);
      load();
    } catch (err) {
      alert(err.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const set = (f) => (e) => setForm({ ...form, [f]: e.target.value });

  return (
    <AdminLayout title="Class Sessions">
      <div className="admin-section-header">
        <span>{sessions.length} sessions</span>
        <button onClick={openNew} className="btn-admin-primary">+ New Session</button>
      </div>

      {showForm && (
        <div className="modal-overlay">
          <div className="modal modal-lg">
            <h2>{editing ? 'Edit Session' : 'New Session'}</h2>
            <form onSubmit={handleSave} className="admin-form">
              <div className="form-row">
                <label>Title<input value={form.title} onChange={set('title')} required /></label>
                <label>Session Type
                  <select value={form.sessionType} onChange={set('sessionType')}>
                    {['decor styling','event setup','private class','workshop'].map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                </label>
              </div>
              <label>Description<textarea value={form.description} onChange={set('description')} rows={3} required /></label>
              <div className="form-row">
                <label>Instructor<input value={form.instructor} onChange={set('instructor')} required /></label>
                <label>Location<input value={form.location} onChange={set('location')} required /></label>
              </div>
              <div className="form-row">
                <label>Date & Time<input type="datetime-local" value={form.date} onChange={set('date')} required /></label>
                <label>Duration (min)<input type="number" value={form.durationMinutes} onChange={set('durationMinutes')} /></label>
              </div>
              <div className="form-row">
                <label>Price ($)<input type="number" min="0" step="0.01" value={form.price} onChange={set('price')} required /></label>
                <label>Max Seats<input type="number" min="1" value={form.maxSeats} onChange={set('maxSeats')} required /></label>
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

      <div className="sessions-admin-list">
        {sessions.map((s) => {
          const confirmed = s.registrations?.filter((r) => r.status === 'confirmed').reduce((sum, r) => sum + r.seats, 0) || 0;
          const waitlist = s.registrations?.filter((r) => r.status === 'waitlist').length || 0;
          return (
            <div key={s._id} className="admin-session-card">
              <div className="admin-session-header">
                <div>
                  <h3>{s.title}</h3>
                  <p className="muted">{new Date(s.date).toLocaleString()} · {s.location}</p>
                </div>
                <div className="session-admin-meta">
                  <span className="seats-badge">{confirmed}/{s.maxSeats} seats</span>
                  {waitlist > 0 && <span className="seats-badge few">{waitlist} waitlist</span>}
                  <span className="price">${s.price}</span>
                  <button onClick={() => openEdit(s)} className="btn-edit">Edit</button>
                  <button onClick={() => setExpanded(expanded === s._id ? null : s._id)} className="btn-view">
                    {expanded === s._id ? 'Hide' : 'Registrations'}
                  </button>
                </div>
              </div>
              {expanded === s._id && (
                <div className="registrations-table">
                  <table className="admin-table">
                    <thead><tr><th>Name</th><th>Email</th><th>Seats</th><th>Status</th><th>Booked</th></tr></thead>
                    <tbody>
                      {s.registrations?.filter((r) => r.status !== 'cancelled').map((r, i) => (
                        <tr key={i}>
                          <td>{r.name}</td>
                          <td>{r.email}</td>
                          <td>{r.seats}</td>
                          <td><span className={`status-badge status-${r.status === 'confirmed' ? 'delivered' : 'pending'}`}>{r.status}</span></td>
                          <td>{new Date(r.bookedAt).toLocaleDateString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </AdminLayout>
  );
}
