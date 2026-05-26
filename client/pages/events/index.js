import { useEffect, useState } from 'react';
import Layout from '../../components/Layout';
import EventCard from '../../components/EventCard';
import { api } from '../../lib/api';

const CATEGORIES = ['all', 'workshop', 'exhibition', 'masterclass', 'networking'];

export default function Events() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('all');

  useEffect(() => {
    setLoading(true);
    const params = category !== 'all' ? `?category=${category}` : '';
    api.get(`/api/events${params}`)
      .then((r) => setEvents(r.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [category]);

  return (
    <Layout>
      <div className="page-container">
        <div className="page-header">
          <h1>Upcoming Events</h1>
          <p>Discover design exhibitions, masterclasses, and networking events.</p>
        </div>
        <div className="filter-tabs">
          {CATEGORIES.map((c) => (
            <button key={c} onClick={() => setCategory(c)} className={`cat-tab ${category === c ? 'active' : ''}`}>
              {c === 'all' ? 'All Events' : c.charAt(0).toUpperCase() + c.slice(1)}
            </button>
          ))}
        </div>
        {loading ? (
          <div className="loading-grid">
            {Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton-card" />)}
          </div>
        ) : events.length === 0 ? (
          <div className="empty-state"><p>No events scheduled at the moment. Check back soon!</p></div>
        ) : (
          <div className="grid grid-3">
            {events.map((e) => <EventCard key={e._id} event={e} />)}
          </div>
        )}
      </div>
    </Layout>
  );
}
