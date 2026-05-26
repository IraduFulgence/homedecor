import Link from 'next/link';
import { useRouter } from 'next/router';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import CartSidebar from './CartSidebar';

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const { totalItems, setIsOpen } = useCart();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  const isActive = (href) => router.pathname === href || router.pathname.startsWith(href + '/');

  return (
    <div className="app-shell">
      <header className="header">
        <div className="brand">
          <Link href="/">HomeDecor</Link>
        </div>
        <nav className="main-nav">
          <Link href="/shop" className={isActive('/shop') ? 'nav-link active' : 'nav-link'}>Shop</Link>
          <Link href="/sessions" className={isActive('/sessions') ? 'nav-link active' : 'nav-link'}>Classes</Link>
          <Link href="/events" className={isActive('/events') ? 'nav-link active' : 'nav-link'}>Events</Link>
        </nav>
        <div className="header-actions">
          <button className="cart-btn" onClick={() => setIsOpen(true)} aria-label="Open cart">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
            </svg>
            {totalItems > 0 && <span className="cart-badge">{totalItems}</span>}
          </button>
          {user ? (
            <div className="user-menu">
              <Link href="/account" className="user-btn">{user.name.split(' ')[0]}</Link>
              <button onClick={handleLogout} className="logout-btn">Logout</button>
            </div>
          ) : (
            <div className="auth-btns">
              <Link href="/login" className="nav-link">Login</Link>
              <Link href="/register" className="btn-primary-sm">Sign Up</Link>
            </div>
          )}
          <Link href="/admin" className="admin-link" title="Admin Dashboard">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01z"/>
            </svg>
          </Link>
        </div>
      </header>
      <main>{children}</main>
      <footer className="footer">
        <div className="footer-inner">
          <div>
            <strong>HomeDecor</strong>
            <p>Premium decor, workshops & events for unforgettable spaces.</p>
          </div>
          <div>
            <strong>Quick Links</strong>
            <Link href="/shop">Shop</Link>
            <Link href="/sessions">Classes</Link>
            <Link href="/events">Events</Link>
          </div>
          <div>
            <strong>Account</strong>
            {user ? (
              <>
                <Link href="/account">My Account</Link>
                <Link href="/account/orders">My Orders</Link>
                <Link href="/account/bookings">My Bookings</Link>
              </>
            ) : (
              <>
                <Link href="/login">Login</Link>
                <Link href="/register">Register</Link>
              </>
            )}
          </div>
        </div>
        <p className="footer-copy">&copy; {new Date().getFullYear()} HomeDecor Platform</p>
      </footer>
      <CartSidebar />
    </div>
  );
}
