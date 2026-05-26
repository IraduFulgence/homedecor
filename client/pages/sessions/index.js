import { useEffect, useState } from 'react';
import Layout from '../../components/Layout';
import SessionCard from '../../components/SessionCard';
import { api } from '../../lib/api';

const TYPES = ['all', 'decor styling', 'event setup', 'private class', 'workshop'];

export default function Sessions() {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [type, setType] = useState('all');

  useEffect(() => {
    setLoading(true);
    const params = type !== 'all' ? `?type=${encodeURIComponent(type)}` : '';
    api.get(`/api/sessions${params}`)
      .then((r) => setSessions(r.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [type]);

  return (
    <Layout>
      <div className="page-container">
        <div className="page-header">
          <h1>Class Sessions</h1>
          <p>Learn from expert decorators and stylists in hands-on, intimate sessions.</p>
        </div>
        <div className="filter-tabs">
          {TYPES.map((t) => (
            <button key={t} onClick={() => setType(t)} className={`cat-tab ${type === t ? 'active' : ''}`}>
              {t === 'all' ? 'All Types' : t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>
        {loading ? (
          <div className="loading-grid">
            {Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton-card" />)}
          </div>
        ) : sessions.length === 0 ? (
          <div className="empty-state"><p>No sessions available at the moment. Check back soon!</p></div>
        ) : (
          <div className="grid grid-3">
            {sessions.map((s) => <SessionCard key={s._id} session={s} />)}
          </div>
        )}
      </div>
    </Layout>
  );
}
