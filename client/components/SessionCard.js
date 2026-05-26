import Link from 'next/link';

export default function SessionCard({ session }) {
  const date = new Date(session.date);
  const available = session.availableSeats ?? (session.maxSeats - (session.confirmedCount || 0));

  return (
    <div className="card session-card">
      <div className="session-type-badge">{session.sessionType}</div>
      <div className="card-body">
        <h3 className="card-title">{session.title}</h3>
        <p className="card-desc">{session.description.slice(0, 100)}…</p>
        <div className="session-meta">
          <div className="meta-item">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/>
              <line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
            </svg>
            {date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
          </div>
          <div className="meta-item">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
            </svg>
            {date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
          </div>
          <div className="meta-item">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>
            </svg>
            {session.location}
          </div>
        </div>
        <div className="session-footer">
          <div>
            <span className="price">${session.price.toFixed(2)}</span>
            <span className={`seats-badge ${available === 0 ? 'full' : available <= 3 ? 'few' : ''}`}>
              {available === 0 ? 'Full — Waitlist' : `${available} seat${available !== 1 ? 's' : ''} left`}
            </span>
          </div>
          <Link href={`/sessions/${session._id}`} className="btn-book">
            {available === 0 ? 'Join Waitlist' : 'Book Now'}
          </Link>
        </div>
      </div>
    </div>
  );
}
