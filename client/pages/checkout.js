import { useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Layout from '../components/Layout';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { api } from '../lib/api';

export default function Checkout() {
  const router = useRouter();
  const { items, subtotal, clearCart } = useCart();
  const { user, getToken } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    street: '',
    city: '',
    country: '',
    zip: '',
    paymentMethod: 'cash_on_delivery',
    notes: '',
    guestEmail: user?.email || ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const payload = {
        items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
        shippingAddress: { name: form.name, street: form.street, city: form.city, country: form.country, zip: form.zip },
        paymentMethod: form.paymentMethod,
        notes: form.notes,
        guestEmail: form.guestEmail
      };

      const token = getToken();
      const config = token ? { headers: { Authorization: `Bearer ${token}` } } : {};
      const res = await api.post('/api/orders', payload, config);
      clearCart();
      router.push(`/account/orders?new=${res.data._id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to place order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0) {
    return (
      <Layout>
        <div className="empty-cart-page">
          <h1>Your cart is empty</h1>
          <Link href="/shop" className="btn-hero-primary">Browse Shop</Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="checkout-page">
        <h1>Checkout</h1>
        <div className="checkout-layout">
          <form onSubmit={handleSubmit} className="checkout-form">
            <h2>Shipping Details</h2>
            <div className="form-row">
              <label>Full Name<input value={form.name} onChange={set('name')} required /></label>
              {!user && <label>Email<input type="email" value={form.guestEmail} onChange={set('guestEmail')} required /></label>}
            </div>
            <label>Street Address<input value={form.street} onChange={set('street')} required /></label>
            <div className="form-row">
              <label>City<input value={form.city} onChange={set('city')} required /></label>
              <label>ZIP / Postal<input value={form.zip} onChange={set('zip')} /></label>
            </div>
            <label>Country<input value={form.country} onChange={set('country')} required /></label>
            <label>Order Notes (optional)<textarea value={form.notes} onChange={set('notes')} rows={3} /></label>

            <h2>Payment Method</h2>
            <div className="payment-methods">
              {[
                { value: 'cash_on_delivery', label: 'Cash on Delivery', desc: 'Pay when your order arrives' },
                { value: 'bank_transfer', label: 'Bank Transfer', desc: 'Transfer payment before shipment' }
              ].map((m) => (
                <label key={m.value} className={`payment-option ${form.paymentMethod === m.value ? 'selected' : ''}`}>
                  <input type="radio" name="payment" value={m.value} checked={form.paymentMethod === m.value} onChange={set('paymentMethod')} />
                  <div>
                    <strong>{m.label}</strong>
                    <p>{m.desc}</p>
                  </div>
                </label>
              ))}
            </div>

            {error && <p className="form-error">{error}</p>}
            <button type="submit" className="btn-submit" disabled={loading}>
              {loading ? 'Placing Order…' : `Place Order — $${subtotal.toFixed(2)}`}
            </button>
          </form>

          <div className="order-review">
            <h2>Your Order</h2>
            {items.map((item) => (
              <div key={item.productId} className="order-review-item">
                <img src={item.imageUrl} alt={item.title} />
                <div>
                  <p>{item.title}</p>
                  <p className="muted">Qty: {item.quantity}</p>
                </div>
                <span>${(item.price * item.quantity).toFixed(2)}</span>
              </div>
            ))}
            <div className="order-review-total">
              <span>Total</span>
              <strong>${subtotal.toFixed(2)}</strong>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
