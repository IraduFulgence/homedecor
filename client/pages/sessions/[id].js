import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Layout from '../../components/Layout';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../lib/api';

export default function SessionDetail() {
  const router = useRouter();
  const { id } = router.query;
  const { user } = useAuth();
  const [session, setSession] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', phone: '', seats: 1 });
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!id) return;
    api.get(`/api/sessions/${id}`).then((r) => {
      setSession(r.data);
      if (user) setForm((f) => ({ ...f, name: user.name, email: user.email }));
    }).catch(() => router.push('/sessions'));
  }, [id, user]);

  const handleBook = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const token = localStorage.getItem('hd_user_token');
      const config = token ? { headers: { Authorization: `Bearer ${token}` } } : {};
      const res = await api.post(`/api/sessions/${id}/book`, form, config);
      setResult(res.data);
      api.get(`/api/sessions/${id}`).then((r) => setSession(r.data));
    } catch (err) {
      setError(err.response?.data?.message || 'Booking failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!session) return <Layout><div className="loading-page"><p>Loading…</p></div></Layout>;

  const date = new Date(session.date);
  const available = session.availableSeats ?? 0;

  return (
    <Layout>
      <div className="detail-page">
        <Link href="/sessions" className="back-link">← Back to Classes</Link>
        <div className="detail-grid">
          <div className="detail-main">
            <div className="session-type-badge lg">{session.sessionType}</div>
            <h1>{session.title}</h1>
            <p className="detail-desc">{session.description}</p>
            <div className="detail-meta">
              <div className="meta-group">
                <label>Instructor</label>
                <p>{session.instructor}</p>
              </div>
              <div className="meta-group">
                <label>Date & Time</label>
                <p>{date.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                <p>{date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</p>
              </div>
              <div className="meta-group">
                <label>Duration</label>
                <p>{session.durationMinutes} minutes</p>
              </div>
              <div className="meta-group">
                <label>Location</label>
                <p>{session.location}</p>
              </div>
              <div className="meta-group">
                <label>Price per seat</label>
                <p className="price">${session.price.toFixed(2)}</p>
              </div>
              <div className="meta-group">
                <label>Availability</label>
                <p className={available === 0 ? 'text-danger' : available <= 3 ? 'text-warning' : 'text-success'}>
                  {available === 0 ? 'Fully booked — waitlist open' : `${available} of ${session.maxSeats} seats available`}
                </p>
              </div>
            </div>
          </div>

          <div className="booking-panel">
            {result ? (
              <div className={`booking-result ${result.status}`}>
                <h2>{result.status === 'confirmed' ? '🎉 Booking Confirmed!' : '📋 On Waitlist'}</h2>
                <p>{result.message}</p>
                <p><strong>{session.title}</strong></p>
                <p>{date.toLocaleDateString()}</p>
                {!user && <p className="muted">Check your email for confirmation.</p>}
                <Link href="/sessions" className="btn-primary-sm">Browse More Classes</Link>
              </div>
            ) : (
              <>
                <h2>{available === 0 ? 'Join Waitlist' : 'Book This Session'}</h2>
                <p className="muted">
                  {available === 0
                    ? 'You\'ll be notified when a spot opens up.'
                    : `${available} seat${available !== 1 ? 's' : ''} remaining`}
                </p>
                <form onSubmit={handleBook} className="booking-form-inline">
                  <label>Full Name<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></label>
                  <label>Email<input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></label>
                  <label>Phone (optional)<input type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></label>
                  {available > 0 && (
                    <label>
                      Seats
                      <input type="number" min="1" max={available} value={form.seats} onChange={(e) => setForm({ ...form, seats: Number(e.target.value) })} />
                    </label>
                  )}
                  {error && <p className="form-error">{error}</p>}
                  <button type="submit" className="btn-submit" disabled={loading}>
                    {loading ? 'Processing…' : available === 0 ? 'Join Waitlist' : `Book — $${(session.price * form.seats).toFixed(2)}`}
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
