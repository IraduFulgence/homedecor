import { useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Layout from '../../components/Layout';
import { useAuth } from '../../context/AuthContext';

export default function MyBookings() {
  const router = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading && !user) router.push('/login?redirect=/account/bookings');
  }, [user, loading]);

  if (loading || !user) return null;

  return (
    <Layout>
      <div className="account-page">
        <div className="account-header">
          <div>
            <Link href="/account" className="back-link">← My Account</Link>
            <h1>My Bookings</h1>
          </div>
        </div>
        <div className="empty-state">
          <p>Session booking history will appear here after you&apos;ve booked a class.</p>
          <Link href="/sessions" className="btn-primary-sm">Browse Classes</Link>
        </div>
      </div>
    </Layout>
  );
}
