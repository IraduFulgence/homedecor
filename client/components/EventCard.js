import Link from 'next/link';

export default function EventCard({ event }) {
  const date = new Date(event.date);
  const available = event.seatsAvailable ?? event.maxAttendees;

  return (
    <div className="card event-card">
      <div className="event-category-badge">{event.category}</div>
      <div className="card-body">
        <h3 className="card-title">{event.name}</h3>
        <p className="card-desc">{event.description.slice(0, 110)}…</p>
        <div className="session-meta">
          <div className="meta-item">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/>
              <line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
            </svg>
            {date.toLocaleDateString('en-US', { weekday: 'short', month: 'long', day: 'numeric', year: 'numeric' })}
          </div>
          <div className="meta-item">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>
            </svg>
            {event.location}
          </div>
        </div>
        <div className="session-footer">
          <div>
            <span className="price">${event.price.toFixed(2)}</span>
            <span className={`seats-badge ${available === 0 ? 'full' : available <= 5 ? 'few' : ''}`}>
              {available === 0 ? 'Full — Waitlist Available' : `${available} spots left`}
            </span>
          </div>
          <Link href={`/events/${event._id}`} className="btn-book">Register</Link>
        </div>
      </div>
    </div>
  );
}
