'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { auth } from '@/lib/auth';

export default function DashboardRoot() {
  const router = useRouter();

  useEffect(() => {
    auth.getCurrentUser().then(user => {
      if (!user) { router.replace('/auth/login'); return; }
      switch (user.role) {
        case 'company': router.replace('/dashboard/company'); break;
        case 'driver':  router.replace('/dashboard/driver');  break;
        case 'admin':   router.replace('/dashboard/admin');   break;
        default:        router.replace('/auth/login');
      }
    });
  }, [router]);

  return (
    <div style={{ minHeight: '100vh', background: '#060E1A', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ width: '48px', height: '48px', border: '3px solid rgba(249,115,22,0.3)', borderTopColor: '#F97316', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto 16px' }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        <p style={{ color: 'rgba(255,255,255,0.5)', fontFamily: 'Outfit, sans-serif' }}>Redirecting…</p>
      </div>
    </div>
  );
}
