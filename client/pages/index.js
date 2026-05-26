import { useEffect, useState } from 'react';
import Link from 'next/link';
import Layout from '../components/Layout';
import ProductCard from '../components/ProductCard';
import SessionCard from '../components/SessionCard';
import EventCard from '../components/EventCard';
import { api } from '../lib/api';

export default function Home() {
  const [products, setProducts] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [events, setEvents] = useState([]);

  useEffect(() => {
    api.get('/api/products?featured=true&limit=4').then((r) => setProducts(r.data.products || [])).catch(() => {});
    api.get('/api/sessions?limit=3').then((r) => setSessions(r.data || [])).catch(() => {});
    api.get('/api/events?limit=3').then((r) => setEvents(r.data || [])).catch(() => {});
  }, []);

  return (
    <Layout>
      <section className="hero">
        <div className="hero-content">
          <p className="hero-tag">Decor · Classes · Events</p>
          <h1>Transform Every Space Into Something Extraordinary</h1>
          <p className="hero-sub">Shop premium home decor, book expert-led styling classes, and attend exclusive design events.</p>
          <div className="hero-actions">
            <Link href="/shop" className="btn-hero-primary">Shop Now</Link>
            <Link href="/sessions" className="btn-hero-secondary">Browse Classes</Link>
          </div>
        </div>
        <div className="hero-stats">
          <div className="hero-stat"><strong>500+</strong><span>Products</span></div>
          <div className="hero-stat"><strong>50+</strong><span>Classes Monthly</span></div>
          <div className="hero-stat"><strong>10k+</strong><span>Happy Customers</span></div>
        </div>
      </section>

      {products.length > 0 && (
        <section className="section">
          <div className="section-header">
            <h2>Featured Decor</h2>
            <Link href="/shop" className="view-all">View all →</Link>
          </div>
          <div className="grid grid-4">
            {products.map((p) => <ProductCard key={p._id} product={p} />)}
          </div>
        </section>
      )}

      <section className="section promo-grid">
        <Link href="/shop?category=furniture" className="promo-card promo-large">
          <div className="promo-overlay">
            <h3>Furniture</h3>
            <p>Pieces that define a room</p>
          </div>
        </Link>
        <div className="promo-col">
          <Link href="/shop?category=lighting" className="promo-card">
            <div className="promo-overlay">
              <h3>Lighting</h3>
              <p>Set the mood</p>
            </div>
          </Link>
          <Link href="/shop?category=art" className="promo-card">
            <div className="promo-overlay">
              <h3>Art & Prints</h3>
              <p>Stories on your wall</p>
            </div>
          </Link>
        </div>
      </section>

      {sessions.length > 0 && (
        <section className="section">
          <div className="section-header">
            <h2>Upcoming Classes</h2>
            <Link href="/sessions" className="view-all">View all →</Link>
          </div>
          <div className="grid grid-3">
            {sessions.map((s) => <SessionCard key={s._id} session={s} />)}
          </div>
        </section>
      )}

      {events.length > 0 && (
        <section className="section">
          <div className="section-header">
            <h2>Upcoming Events</h2>
            <Link href="/events" className="view-all">View all →</Link>
          </div>
          <div className="grid grid-3">
            {events.map((e) => <EventCard key={e._id} event={e} />)}
          </div>
        </section>
      )}

      <section className="section cta-section">
        <h2>Ready to redesign your space?</h2>
        <p>Join thousands of customers who trust HomeDecor for premium products and expert guidance.</p>
        <div className="cta-actions">
          <Link href="/register" className="btn-hero-primary">Create Account</Link>
          <Link href="/shop" className="btn-hero-secondary">Browse Shop</Link>
        </div>
      </section>
    </Layout>
  );
}
