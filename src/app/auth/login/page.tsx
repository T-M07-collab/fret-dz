'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { auth } from '@/lib/auth';

export default function LoginPage() {
  const router = useRouter();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    // Redirect if already logged in
    auth.getCurrentUser().then(user => {
      if (user) router.push(`/dashboard/${user.role}`);
    });
  }, [router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      const user = await auth.login(form.email, form.password);
      router.push(`/dashboard/${user.role}`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Login failed');
      setLoading(false);
    }
  }

  const input = {
    width: '100%', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)',
    borderRadius: '12px', padding: '13px 16px', color: 'white', fontSize: '0.92rem',
    outline: 'none', fontFamily: 'Inter, sans-serif', boxSizing: 'border-box' as const,
    transition: 'border-color 0.2s',
  };

  const DEMOS = [
    { role: 'Company', email: 'company@demo.dz' },
    { role: 'Driver',  email: 'driver@demo.dz' },
    { role: 'Admin',   email: 'admin@demo.dz' },
  ];

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg,#060E1A 0%,#0A1628 60%,#0F1F3D 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px', fontFamily: 'Inter, sans-serif' }}>
      <div style={{ width: '100%', maxWidth: '420px' }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <Link href="/" style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ width: '48px', height: '48px', background: 'linear-gradient(135deg,#F97316,#EA6B0A)', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="26" height="26" viewBox="0 0 24 24" fill="white"><path d="M20 8h-3V4H3c-1.1 0-2 .9-2 2v11h2c0 1.66 1.34 3 3 3s3-1.34 3-3h6c0 1.66 1.34 3 3 3s3-1.34 3-3h2v-5l-3-4z"/></svg>
            </div>
            <span style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: '1.8rem', color: 'white' }}>
              Fret<span style={{ color: '#F97316' }}>-DZ</span>
            </span>
          </Link>
          <p style={{ color: 'rgba(255,255,255,0.4)', marginTop: '10px', fontSize: '0.9rem' }}>Algeria&apos;s B2B Logistics Platform</p>
        </div>

        <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '24px', padding: '32px' }}>
          <h1 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: '1.5rem', color: 'white', marginBottom: '8px' }}>Welcome back</h1>
          <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.88rem', marginBottom: '28px' }}>Sign in to your FRET-DZ account</p>

          {/* Demo accounts */}
          <div style={{ background: 'rgba(249,115,22,0.08)', border: '1px solid rgba(249,115,22,0.2)', borderRadius: '14px', padding: '14px 16px', marginBottom: '24px' }}>
            <div style={{ color: '#F97316', fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: '0.8rem', marginBottom: '10px' }}>🎯 Demo Accounts (password: demo1234)</div>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {DEMOS.map(d => (
                <button key={d.role} onClick={() => setForm({ email: d.email, password: 'demo1234' })}
                  style={{ background: 'rgba(249,115,22,0.15)', border: '1px solid rgba(249,115,22,0.3)', borderRadius: '8px', padding: '5px 12px', color: '#F97316', fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: '0.78rem', cursor: 'pointer' }}>
                  {d.role}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', color: 'rgba(255,255,255,0.6)', fontSize: '0.82rem', fontFamily: 'Outfit, sans-serif', marginBottom: '6px' }}>Email</label>
              <input type="email" required value={form.email}
                onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                placeholder="you@example.dz" style={input}
                onFocus={e => (e.currentTarget.style.borderColor = '#F97316')}
                onBlur={e => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.12)')} />
            </div>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <label style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.82rem', fontFamily: 'Outfit, sans-serif' }}>Password</label>
                <Link href="/auth/forgot-password" style={{ color: '#F97316', fontSize: '0.78rem', fontFamily: 'Outfit, sans-serif', textDecoration: 'none' }}>Forgot password?</Link>
              </div>
              <input type="password" required value={form.password}
                onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                placeholder="••••••••" style={input}
                onFocus={e => (e.currentTarget.style.borderColor = '#F97316')}
                onBlur={e => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.12)')} />
            </div>

            {error && <div style={{ background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: '10px', padding: '11px 14px', color: '#FCA5A5', fontSize: '0.85rem' }}>{error}</div>}

            <button type="submit" disabled={loading} style={{
              background: loading ? 'rgba(249,115,22,0.5)' : 'linear-gradient(135deg,#F97316,#EA6B0A)',
              border: 'none', borderRadius: '12px', padding: '14px', color: 'white',
              fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '1rem',
              cursor: loading ? 'not-allowed' : 'pointer', transition: 'all 0.2s',
              boxShadow: loading ? 'none' : '0 4px 20px rgba(249,115,22,0.35)',
            }}>
              {loading ? 'Signing in…' : '→ Sign In'}
            </button>
          </form>

          <p style={{ textAlign: 'center', color: 'rgba(255,255,255,0.4)', fontSize: '0.85rem', marginTop: '20px' }}>
            No account?{' '}
            <Link href="/auth/register" style={{ color: '#F97316', textDecoration: 'none', fontWeight: 600 }}>Register here</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
