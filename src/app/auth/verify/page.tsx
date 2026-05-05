'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { store } from '@/lib/store';

// No-op verify page — app uses localStorage auth, no email verification needed
export default function VerifyPage() {
  const [done, setDone] = useState(false);

  useEffect(() => {
    // Auto-redirect after a short delay
    const t = setTimeout(() => setDone(true), 1500);
    return () => clearTimeout(t);
  }, []);

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0A1628 0%, #1E3A5F 60%, #0A1628 100%)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px',
      position: 'relative', overflow: 'hidden',
    }}>
      <div style={{
        position: 'absolute', inset: 0,
        backgroundImage: 'linear-gradient(rgba(249,115,22,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(249,115,22,0.05) 1px, transparent 1px)',
        backgroundSize: '60px 60px',
      }} />
      <div style={{
        background: 'rgba(255,255,255,0.04)', backdropFilter: 'blur(24px)',
        border: '1px solid rgba(249,115,22,0.2)', borderRadius: '24px',
        padding: '48px 40px', width: '100%', maxWidth: '440px',
        position: 'relative', zIndex: 1, textAlign: 'center',
      }}>
        <Link href="/" style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '10px', marginBottom: '36px' }}>
          <div style={{ width: '36px', height: '36px', background: 'linear-gradient(135deg, #F97316, #EA6B0A)', borderRadius: '9px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="white"><path d="M20 8h-3V4H3c-1.1 0-2 .9-2 2v11h2c0 1.66 1.34 3 3 3s3-1.34 3-3h6c0 1.66 1.34 3 3 3s3-1.34 3-3h2v-5l-3-4z"/></svg>
          </div>
          <span style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: '1.3rem', color: 'white' }}>
            Fret<span style={{ color: '#F97316' }}>-DZ</span>
          </span>
        </Link>

        {!done ? (
          <>
            <div style={{ width: '56px', height: '56px', border: '3px solid rgba(249,115,22,0.2)', borderTopColor: '#F97316', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto 20px' }} />
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
            <h2 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: '1.6rem', color: 'white', marginBottom: '8px' }}>Verifying…</h2>
            <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.9rem' }}>Please wait a moment.</p>
          </>
        ) : (
          <>
            <div style={{ fontSize: '4rem', marginBottom: '16px' }}>🎉</div>
            <h2 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: '1.8rem', color: 'white', marginBottom: '8px' }}>Account Ready!</h2>
            <p style={{ color: 'rgba(255,255,255,0.6)', lineHeight: 1.7, marginBottom: '28px' }}>
              Your account is active. Sign in to start using FRET-DZ.
            </p>
            <Link href="/auth/login" className="btn-primary" style={{ display: 'inline-flex', justifyContent: 'center' }}>
              Sign In to Dashboard
              <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
