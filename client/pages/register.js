import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const router = useRouter();
  const { register } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '', phone: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirm) return setError('Passwords do not match');
    if (form.password.length < 6) return setError('Password must be at least 6 characters');
    setLoading(true);
    try {
      await register(form.name, form.email, form.password, form.phone);
      router.push('/account');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  return (
    <Layout>
      <div className="auth-page">
        <div className="auth-card">
          <h1>Create account</h1>
          <p className="auth-sub">Join HomeDecor today</p>
          <form onSubmit={handleSubmit} className="auth-form">
            <label>Full Name<input value={form.name} onChange={set('name')} required placeholder="Jane Doe" /></label>
            <label>Email<input type="email" value={form.email} onChange={set('email')} required placeholder="you@example.com" /></label>
            <label>Phone (optional)<input type="tel" value={form.phone} onChange={set('phone')} placeholder="+1 234 567 8900" /></label>
            <label>Password<input type="password" value={form.password} onChange={set('password')} required placeholder="Min. 6 characters" /></label>
            <label>Confirm Password<input type="password" value={form.confirm} onChange={set('confirm')} required placeholder="Repeat password" /></label>
            {error && <p className="form-error">{error}</p>}
            <button type="submit" className="btn-submit" disabled={loading}>
              {loading ? 'Creating account…' : 'Create Account'}
            </button>
          </form>
          <p className="auth-switch">Already have an account? <Link href="/login">Sign in</Link></p>
        </div>
      </div>
    </Layout>
  );
}
