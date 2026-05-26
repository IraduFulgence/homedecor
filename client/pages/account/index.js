import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Layout from '../../components/Layout';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../lib/api';

export default function Account() {
  const router = useRouter();
  const { user, loading, getToken, logout } = useAuth();
  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    if (!loading && !user) router.push('/login?redirect=/account');
  }, [user, loading]);

  useEffect(() => {
    if (!user) return;
    const token = getToken();
    const config = { headers: { Authorization: `Bearer ${token}` } };
    api.get('/api/orders/my', config).then((r) => setOrders(r.data.slice(0, 3))).catch(() => {});
  }, [user]);

  if (loading || !user) return null;

  return (
    <Layout>
      <div className="account-page">
        <div className="account-header">
          <div>
            <h1>Welcome back, {user.name.split(' ')[0]}!</h1>
            <p>{user.email}</p>
          </div>
          <button onClick={() => { logout(); router.push('/'); }} className="logout-btn">Logout</button>
        </div>

        <div className="account-grid">
          <Link href="/account/orders" className="account-card">
            <div className="account-card-icon">📦</div>
            <h3>My Orders</h3>
            <p>Track and manage your purchases</p>
          </Link>
          <Link href="/account/bookings" className="account-card">
            <div className="account-card-icon">📅</div>
            <h3>My Bookings</h3>
            <p>View your class reservations</p>
          </Link>
          <Link href="/shop" className="account-card">
            <div className="account-card-icon">🛍️</div>
            <h3>Shop Now</h3>
            <p>Browse our latest decor</p>
          </Link>
          <Link href="/sessions" className="account-card">
            <div className="account-card-icon">🎨</div>
            <h3>Book a Class</h3>
            <p>Reserve your next session</p>
          </Link>
        </div>

        {orders.length > 0 && (
          <section className="account-section">
            <div className="section-header">
              <h2>Recent Orders</h2>
              <Link href="/account/orders" className="view-all">View all →</Link>
            </div>
            <div className="orders-list">
              {orders.map((order) => (
                <div key={order._id} className="order-row">
                  <div>
                    <p className="order-id">#{order._id.slice(-8).toUpperCase()}</p>
                    <p className="muted">{new Date(order.createdAt).toLocaleDateString()}</p>
                  </div>
                  <div>
                    <p>{order.items.length} item{order.items.length !== 1 ? 's' : ''}</p>
                  </div>
                  <span className={`status-badge status-${order.status}`}>{order.status}</span>
                  <span className="order-total">${order.total.toFixed(2)}</span>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </Layout>
  );
}
