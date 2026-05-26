import { useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { api } from '../../lib/api';

export default function AdminLogin() {
  const router = useRouter();
  const [creds, setCreds] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/api/admin/login', creds);
      localStorage.setItem('homedecor_token', res.data.token);
      localStorage.setItem('homedecor_admin', JSON.stringify({ email: res.data.email, role: res.data.role }));
      router.push('/admin/dashboard');
    } catch (err) {
      setError('Invalid credentials. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-login-page">
      <div className="admin-login-card">
        <div className="admin-login-brand">
          <h1>HomeDecor</h1>
          <p>Admin Portal</p>
        </div>
        <form onSubmit={handleSubmit} className="auth-form">
          <label>Admin Email<input type="email" value={creds.email} onChange={(e) => setCreds({ ...creds, email: e.target.value })} required placeholder="admin@homedecor.local" /></label>
          <label>Password<input type="password" value={creds.password} onChange={(e) => setCreds({ ...creds, password: e.target.value })} required placeholder="••••••••" /></label>
          {error && <p className="form-error">{error}</p>}
          <button type="submit" className="btn-submit" disabled={loading}>{loading ? 'Signing in…' : 'Sign In to Admin'}</button>
        </form>
        <p className="auth-switch"><Link href="/">← Back to site</Link></p>
      </div>
    </div>
  );
}
