import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Layout from '../../components/Layout';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../lib/api';

export default function EventDetail() {
  const router = useRouter();
  const { id } = router.query;
  const { user } = useAuth();
  const [event, setEvent] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', phone: '', seats: 1 });
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!id) return;
    api.get(`/api/events/${id}`).then((r) => {
      setEvent(r.data);
      if (user) setForm((f) => ({ ...f, name: user.name, email: user.email }));
    }).catch(() => router.push('/events'));
  }, [id, user]);

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const token = localStorage.getItem('hd_user_token');
      const config = token ? { headers: { Authorization: `Bearer ${token}` } } : {};
      const res = await api.post(`/api/events/${id}/register`, form, config);
      setResult(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!event) return <Layout><div className="loading-page"><p>Loading…</p></div></Layout>;

  const date = new Date(event.date);
  const available = event.seatsAvailable ?? 0;

  return (
    <Layout>
      <div className="detail-page">
        <Link href="/events" className="back-link">← Back to Events</Link>
        <div className="detail-grid">
          <div className="detail-main">
            <div className="event-category-badge lg">{event.category}</div>
            <h1>{event.name}</h1>
            <p className="detail-desc">{event.description}</p>
            <div className="detail-meta">
              <div className="meta-group">
                <label>Date</label>
                <p>{date.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
              </div>
              {event.endDate && (
                <div className="meta-group">
                  <label>End Date</label>
                  <p>{new Date(event.endDate).toLocaleDateString()}</p>
                </div>
              )}
              <div className="meta-group">
                <label>Location</label>
                <p>{event.location}</p>
              </div>
              <div className="meta-group">
                <label>Price per person</label>
                <p className="price">${event.price.toFixed(2)}</p>
              </div>
              <div className="meta-group">
                <label>Availability</label>
                <p className={available === 0 ? 'text-danger' : available <= 10 ? 'text-warning' : 'text-success'}>
                  {available === 0
                    ? `Fully booked — ${event.waitlistCount || 0} on waitlist`
                    : `${available} of ${event.maxAttendees} spots available`}
                </p>
              </div>
            </div>
          </div>

          <div className="booking-panel">
            {result ? (
              <div className={`booking-result ${result.status}`}>
                <h2>{result.status === 'confirmed' ? '🎉 Registered!' : '📋 On Waitlist'}</h2>
                <p>{result.message}</p>
                <p><strong>{event.name}</strong></p>
                <p>{date.toLocaleDateString()}</p>
                {result.totalPaid > 0 && <p>Amount due: <strong>${result.totalPaid.toFixed(2)}</strong></p>}
                <Link href="/events" className="btn-primary-sm">Browse More Events</Link>
              </div>
            ) : (
              <>
                <h2>{available === 0 ? 'Join Waitlist' : 'Register for Event'}</h2>
                <p className="muted">
                  {available === 0 ? 'Get notified when spots open.' : `${available} spot${available !== 1 ? 's' : ''} remaining`}
                </p>
                <form onSubmit={handleRegister} className="booking-form-inline">
                  <label>Full Name<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></label>
                  <label>Email<input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></label>
                  <label>Phone (optional)<input type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></label>
                  {available > 0 && (
                    <label>
                      Number of seats
                      <input type="number" min="1" max={Math.min(available, 10)} value={form.seats} onChange={(e) => setForm({ ...form, seats: Number(e.target.value) })} />
                    </label>
                  )}
                  {error && <p className="form-error">{error}</p>}
                  <button type="submit" className="btn-submit" disabled={loading}>
                    {loading ? 'Processing…' : available === 0 ? 'Join Waitlist' : `Register — $${(event.price * form.seats).toFixed(2)}`}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
