'use client';
import { useState } from 'react';
import Link from 'next/link';
import { auth } from '@/lib/auth';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      await auth.resetPassword(email);
      setSent(true);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to send reset email');
      setLoading(false);
    }
  }

  const input = {
    width: '100%', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)',
    borderRadius: '12px', padding: '13px 16px', color: 'white', fontSize: '0.92rem',
    outline: 'none', fontFamily: 'Inter, sans-serif', boxSizing: 'border-box' as const,
  };

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg,#060E1A 0%,#0A1628 60%,#0F1F3D 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px', fontFamily: 'Inter, sans-serif' }}>
      <div style={{ width: '100%', maxWidth: '420px' }}>
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <Link href="/" style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ width: '48px', height: '48px', background: 'linear-gradient(135deg,#F97316,#EA6B0A)', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="26" height="26" viewBox="0 0 24 24" fill="white"><path d="M20 8h-3V4H3c-1.1 0-2 .9-2 2v11h2c0 1.66 1.34 3 3 3s3-1.34 3-3h6c0 1.66 1.34 3 3 3s3-1.34 3-3h2v-5l-3-4z"/></svg>
            </div>
            <span style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: '1.8rem', color: 'white' }}>Fret<span style={{ color: '#F97316' }}>-DZ</span></span>
          </Link>
        </div>

        <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '24px', padding: '32px' }}>
          {sent ? (
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '3rem', marginBottom: '16px' }}>📧</div>
              <h2 style={{ fontFamily: 'Outfit, sans-serif', color: 'white', fontWeight: 800, fontSize: '1.4rem', marginBottom: '12px' }}>Check your email</h2>
              <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.9rem', lineHeight: 1.7, marginBottom: '24px' }}>
                We sent a password reset link to <strong style={{ color: 'white' }}>{email}</strong>. Click the link to set a new password.
              </p>
              <Link href="/auth/login" style={{ color: '#F97316', fontFamily: 'Outfit, sans-serif', fontWeight: 600, textDecoration: 'none' }}>← Back to Login</Link>
            </div>
          ) : (
            <>
              <h1 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: '1.5rem', color: 'white', marginBottom: '8px' }}>Reset Password</h1>
              <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.88rem', marginBottom: '28px' }}>Enter your email and we&apos;ll send a reset link</p>
              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', color: 'rgba(255,255,255,0.6)', fontSize: '0.82rem', fontFamily: 'Outfit, sans-serif', marginBottom: '6px' }}>Email</label>
                  <input type="email" required value={email} onChange={e => setEmail(e.target.value)}
                    placeholder="you@example.dz" style={input}
                    onFocus={e => (e.currentTarget.style.borderColor = '#F97316')}
                    onBlur={e => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.12)')} />
                </div>
                {error && <div style={{ background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: '10px', padding: '11px 14px', color: '#FCA5A5', fontSize: '0.85rem' }}>{error}</div>}
                <button type="submit" disabled={loading} style={{
                  background: 'linear-gradient(135deg,#F97316,#EA6B0A)', border: 'none', borderRadius: '12px',
                  padding: '14px', color: 'white', fontFamily: 'Outfit, sans-serif', fontWeight: 700,
                  fontSize: '1rem', cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.7 : 1,
                }}>
                  {loading ? 'Sending…' : '📧 Send Reset Link'}
                </button>
              </form>
              <p style={{ textAlign: 'center', color: 'rgba(255,255,255,0.4)', fontSize: '0.85rem', marginTop: '20px' }}>
                <Link href="/auth/login" style={{ color: '#F97316', textDecoration: 'none', fontWeight: 600 }}>← Back to Login</Link>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
