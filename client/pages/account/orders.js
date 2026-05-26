import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Layout from '../../components/Layout';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../lib/api';

const STATUS_COLORS = { pending: 'orange', confirmed: 'blue', processing: 'purple', shipped: 'teal', delivered: 'green', cancelled: 'red' };

export default function MyOrders() {
  const router = useRouter();
  const { user, loading, getToken } = useAuth();
  const [orders, setOrders] = useState([]);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    if (!loading && !user) router.push('/login?redirect=/account/orders');
  }, [user, loading]);

  useEffect(() => {
    if (!user) return;
    const token = getToken();
    api.get('/api/orders/my', { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => setOrders(r.data))
      .catch(() => {})
      .finally(() => setFetching(false));
  }, [user]);

  const newOrderId = router.query.new;

  if (loading || !user) return null;

  return (
    <Layout>
      <div className="account-page">
        <div className="account-header">
          <div>
            <Link href="/account" className="back-link">← My Account</Link>
            <h1>My Orders</h1>
          </div>
        </div>

        {newOrderId && (
          <div className="success-banner">
            🎉 Order placed successfully! Reference: #{newOrderId.slice(-8).toUpperCase()}
          </div>
        )}

        {fetching ? (
          <div className="loading-grid">{Array.from({ length: 3 }).map((_, i) => <div key={i} className="skeleton-card" />)}</div>
        ) : orders.length === 0 ? (
          <div className="empty-state">
            <p>You haven&apos;t placed any orders yet.</p>
            <Link href="/shop" className="btn-primary-sm">Start Shopping</Link>
          </div>
        ) : (
          <div className="orders-detail-list">
            {orders.map((order) => (
              <div key={order._id} className="order-card">
                <div className="order-card-header">
                  <div>
                    <p className="order-id">Order #{order._id.slice(-8).toUpperCase()}</p>
                    <p className="muted">{new Date(order.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                  </div>
                  <span className={`status-badge status-${order.status}`}>{order.status}</span>
                </div>
                <div className="order-items-preview">
                  {order.items.map((item, i) => (
                    <div key={i} className="order-item-preview">
                      <img src={item.imageUrl} alt={item.title} />
                      <span>{item.title} × {item.quantity}</span>
                      <span>${(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
                <div className="order-card-footer">
                  <span>{order.paymentMethod.replace(/_/g, ' ')}</span>
                  <strong>Total: ${order.total.toFixed(2)}</strong>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
