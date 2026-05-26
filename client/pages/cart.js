import Link from 'next/link';
import Layout from '../components/Layout';
import { useCart } from '../context/CartContext';

export default function Cart() {
  const { items, removeItem, updateQuantity, subtotal, clearCart } = useCart();

  if (items.length === 0) {
    return (
      <Layout>
        <div className="empty-cart-page">
          <h1>Your cart is empty</h1>
          <p>Add some products to get started.</p>
          <Link href="/shop" className="btn-hero-primary">Browse Shop</Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="cart-page">
        <h1>Shopping Cart</h1>
        <div className="cart-layout">
          <div className="cart-items-list">
            {items.map((item) => (
              <div key={item.productId} className="cart-row">
                <img src={item.imageUrl} alt={item.title} />
                <div className="cart-row-info">
                  <h3>{item.title}</h3>
                  <p>${item.price.toFixed(2)} each</p>
                </div>
                <div className="qty-control">
                  <button onClick={() => updateQuantity(item.productId, item.quantity - 1)}>−</button>
                  <span>{item.quantity}</span>
                  <button onClick={() => updateQuantity(item.productId, item.quantity + 1)}>+</button>
                </div>
                <span className="cart-row-total">${(item.price * item.quantity).toFixed(2)}</span>
                <button className="remove-btn" onClick={() => removeItem(item.productId)}>Remove</button>
              </div>
            ))}
          </div>
          <div className="cart-summary">
            <h2>Order Summary</h2>
            <div className="summary-row"><span>Subtotal</span><span>${subtotal.toFixed(2)}</span></div>
            <div className="summary-row"><span>Shipping</span><span>Calculated at checkout</span></div>
            <div className="summary-row total-row"><strong>Total</strong><strong>${subtotal.toFixed(2)}</strong></div>
            <Link href="/checkout" className="btn-checkout">Proceed to Checkout</Link>
            <button onClick={clearCart} className="clear-cart-btn">Clear Cart</button>
          </div>
        </div>
      </div>
    </Layout>
  );
}
