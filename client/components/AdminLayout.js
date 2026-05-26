import { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';

const NAV = [
  { href: '/admin/dashboard', label: 'Dashboard', icon: '📊' },
  { href: '/admin/products', label: 'Products', icon: '🪴' },
  { href: '/admin/orders', label: 'Orders', icon: '📦' },
  { href: '/admin/sessions', label: 'Sessions', icon: '🎨' },
  { href: '/admin/events', label: 'Events', icon: '🎪' },
  { href: '/admin/users', label: 'Users', icon: '👥' },
  { href: '/admin/bookings', label: 'Bookings', icon: '📋' }
];

export default function AdminLayout({ children, title }) {
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem('homedecor_token');
    if (!token) router.push('/admin');
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('homedecor_token');
    localStorage.removeItem('homedecor_admin');
    router.push('/admin');
  };

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <Link href="/admin/dashboard">HomeDecor</Link>
          <span>Admin</span>
        </div>
        <nav className="admin-nav">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`admin-nav-item ${router.pathname === item.href ? 'active' : ''}`}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="admin-sidebar-footer">
          <Link href="/" className="admin-nav-item" target="_blank">🌐 View Site</Link>
          <button onClick={handleLogout} className="admin-nav-item logout">🚪 Logout</button>
        </div>
      </aside>
      <div className="admin-main">
        <header className="admin-topbar">
          <h1 className="admin-page-title">{title}</h1>
        </header>
        <div className="admin-content">{children}</div>
      </div>
    </div>
  );
}
