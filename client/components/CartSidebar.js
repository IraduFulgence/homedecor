import Link from 'next/link';
import { useCart } from '../context/CartContext';

export default function CartSidebar() {
  const { items, isOpen, setIsOpen, removeItem, updateQuantity, subtotal } = useCart();

  if (!isOpen) return null;

  return (
    <>
      <div className="cart-overlay" onClick={() => setIsOpen(false)} />
      <aside className="cart-sidebar">
        <div className="cart-sidebar-header">
          <h2>Your Cart ({items.length})</h2>
          <button onClick={() => setIsOpen(false)} className="close-btn">&times;</button>
        </div>
        {items.length === 0 ? (
          <div className="cart-empty">
            <p>Your cart is empty.</p>
            <Link href="/shop" onClick={() => setIsOpen(false)} className="btn-primary-sm">Browse Shop</Link>
          </div>
        ) : (
          <>
            <div className="cart-items">
              {items.map((item) => (
                <div key={item.productId} className="cart-item">
                  <img src={item.imageUrl} alt={item.title} />
                  <div className="cart-item-info">
                    <p className="cart-item-title">{item.title}</p>
                    <p className="cart-item-price">${item.price.toFixed(2)}</p>
                    <div className="qty-control">
                      <button onClick={() => updateQuantity(item.productId, item.quantity - 1)}>−</button>
                      <span>{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.productId, item.quantity + 1)}>+</button>
                      <button className="remove-btn" onClick={() => removeItem(item.productId)}>Remove</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="cart-footer">
              <div className="cart-subtotal">
                <span>Subtotal</span>
                <strong>${subtotal.toFixed(2)}</strong>
              </div>
              <Link href="/checkout" onClick={() => setIsOpen(false)} className="btn-checkout">
                Proceed to Checkout
              </Link>
            </div>
          </>
        )}
      </aside>
    </>
  );
}
