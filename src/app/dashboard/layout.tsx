'use client';
import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { auth } from '@/lib/auth';
import { type Profile } from '@/lib/supabase';
import NotificationBell from '@/components/NotificationBell';

const NAV: Record<string, { label: string; icon: string; href: string }[]> = {
  company: [
    { label: 'Dashboard',      icon: '📊', href: '/dashboard/company' },
    { label: 'New Shipment',   icon: '📦', href: '/dashboard/company/new-shipment' },
    { label: 'My Shipments',   icon: '🚚', href: '/dashboard/company/shipments' },
    { label: 'History',        icon: '📋', href: '/dashboard/company/history' },
    { label: 'Price Calculator', icon: '🧮', href: '/calculator' },
    { label: 'Chat',           icon: '💬', href: '/dashboard/chat' },
    { label: 'My Profile',     icon: '👤', href: '/dashboard/profile' },
  ],
  driver: [
    { label: 'Dashboard',  icon: '📊', href: '/dashboard/driver' },
    { label: 'Scan QR',    icon: '📷', href: '/dashboard/driver/scan' },
    { label: 'History',    icon: '📋', href: '/dashboard/driver/history' },
    { label: 'Earnings',   icon: '💰', href: '/dashboard/driver/earnings' },
    { label: 'Chat',       icon: '💬', href: '/dashboard/chat' },
    { label: 'My Profile', icon: '👤', href: '/dashboard/profile' },
  ],
  admin: [
    { label: 'Dashboard',  icon: '📊', href: '/dashboard/admin' },
    { label: 'Users',      icon: '👥', href: '/dashboard/admin/users' },
    { label: 'Shipments',  icon: '🚚', href: '/dashboard/admin/shipments' },
    { label: 'Analytics',  icon: '📈', href: '/dashboard/admin/analytics' },
    { label: 'Complaints', icon: '⚠️', href: '/dashboard/admin/complaints' },
    { label: 'My Profile', icon: '👤', href: '/dashboard/profile' },
  ],
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    const saved = localStorage.getItem('fdz-theme');
    return saved ? saved === 'dark' : true;
  });

  useEffect(() => {
    // Load user from Supabase session
    auth.getCurrentUser().then(user => {
      if (!user) {
        router.push('/auth/login');
        return;
      }
      setProfile(user);
      setLoading(false);
    });

    // Listen for auth changes (logout from another tab, token expiry)
    const { data: { subscription } } = auth.onAuthStateChange(user => {
      if (!user) router.push('/auth/login');
      else setProfile(user);
    });

    return () => subscription.unsubscribe();
  }, [router]);

  useEffect(() => {
    localStorage.setItem('fdz-theme', darkMode ? 'dark' : 'light');
    document.documentElement.setAttribute('data-theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  async function handleLogout() {
    await auth.logout();
    router.push('/');
  }

  if (loading) return (
    <div style={{ minHeight: '100vh', background: 'var(--dash-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ width: '48px', height: '48px', border: '3px solid rgba(249,115,22,0.3)', borderTopColor: '#F97316', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto 16px' }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        <p style={{ color: 'var(--dash-text-muted)', fontFamily: 'Outfit, sans-serif' }}>Loading…</p>
      </div>
    </div>
  );

  const role = profile?.role ?? 'company';
  const navItems = NAV[role] ?? [];
  const roleLabel = role === 'company' ? '🏢 Company' : role === 'driver' ? '🚚 Driver' : '🛡️ Admin';

  const bg          = darkMode ? '#060E1A'              : '#EEF2F7';
  const sidebarBg   = darkMode ? 'rgba(10,22,40,0.98)'  : '#FFFFFF';
  const borderColor = darkMode ? 'rgba(249,115,22,0.15)': 'rgba(249,115,22,0.25)';
  const textColor   = darkMode ? '#FFFFFF'               : 'var(--dash-text)';
  const subTextColor= darkMode ? 'rgba(255,255,255,0.5)' : 'var(--dash-text-muted)';

  return (
    <div style={{ minHeight: '100vh', background: bg, display: 'flex', fontFamily: 'Inter, sans-serif', transition: 'background 0.3s' }}>
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 150, display: 'none' }}
          className="mobile-overlay"
        />
      )}

      {/* Sidebar */}
      <aside style={{
        width: '260px', minHeight: '100vh',
        background: sidebarBg,
        borderRight: `1px solid ${borderColor}`,
        display: 'flex', flexDirection: 'column',
        position: 'fixed', top: 0, left: sidebarOpen ? 0 : '-260px',
        zIndex: 200, transition: 'left 0.3s ease',
        boxShadow: darkMode ? 'none' : '4px 0 20px rgba(0,0,0,0.08)',
      }}
        className="lg-sidebar"
      >
        {/* Logo */}
        <div style={{ padding: '24px 20px', borderBottom: `1px solid ${darkMode ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)'}` }}>
          <Link href="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ width: '36px', height: '36px', background: 'linear-gradient(135deg, #F97316, #EA6B0A)', borderRadius: '9px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="white"><path d="M20 8h-3V4H3c-1.1 0-2 .9-2 2v11h2c0 1.66 1.34 3 3 3s3-1.34 3-3h6c0 1.66 1.34 3 3 3s3-1.34 3-3h2v-5l-3-4zM6 18.5c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zm13.5-9l1.96 2.5H17V9.5h2.5zm-1.5 9c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5z"/></svg>
            </div>
            <span style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: '1.2rem', color: textColor }}>
              Fret<span style={{ color: '#F97316' }}>-DZ</span>
            </span>
          </Link>
        </div>

        {/* User info */}
        <div style={{ padding: '16px 20px', borderBottom: `1px solid ${darkMode ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)'}` }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ width: '42px', height: '42px', background: 'linear-gradient(135deg, #F97316, #EA6B0A)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem', color: 'white', fontWeight: 800, fontFamily: 'Outfit, sans-serif' }}>
              {profile?.full_name?.[0]?.toUpperCase() ?? '?'}
            </div>
            <div>
              <div style={{ color: textColor, fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: '0.9rem' }}>{profile?.full_name}</div>
              <div style={{ color: subTextColor, fontSize: '0.75rem' }}>{roleLabel}</div>
            </div>
          </div>
          {profile?.verified && (
            <div style={{ marginTop: '10px', background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.25)', borderRadius: '8px', padding: '5px 10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ fontSize: '0.75rem' }}>✅</span>
              <span style={{ color: '#22C55E', fontSize: '0.75rem', fontFamily: 'Outfit, sans-serif', fontWeight: 600 }}>Verified Account</span>
            </div>
          )}
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: '16px 12px', overflowY: 'auto' }}>
          {navItems.map(item => {
            const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
            return (
              <Link key={item.href} href={item.href} onClick={() => setSidebarOpen(false)} style={{
                display: 'flex', alignItems: 'center', gap: '12px',
                padding: '11px 14px', borderRadius: '12px', textDecoration: 'none',
                marginBottom: '4px', transition: 'all 0.2s',
                background: isActive ? 'rgba(249,115,22,0.15)' : 'transparent',
                border: `1px solid ${isActive ? 'rgba(249,115,22,0.3)' : 'transparent'}`,
                color: isActive ? '#F97316' : subTextColor,
                fontFamily: 'Outfit, sans-serif', fontWeight: isActive ? 700 : 500, fontSize: '0.92rem',
              }}>
                <span style={{ fontSize: '1.1rem' }}>{item.icon}</span>
                {item.label}
                {item.label === 'Chat' && (
                  <span style={{ marginLeft: 'auto', background: '#F97316', borderRadius: '50px', padding: '2px 7px', fontSize: '0.7rem', color: 'white', fontWeight: 700 }}>NEW</span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Theme + Logout */}
        <div style={{ padding: '16px 12px', borderTop: `1px solid ${darkMode ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)'}`, display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <button onClick={() => setDarkMode(!darkMode)} style={{
            width: '100%', display: 'flex', alignItems: 'center', gap: '12px',
            padding: '11px 14px', borderRadius: '12px', border: `1px solid ${darkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'}`,
            background: darkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)', color: textColor,
            fontFamily: 'Outfit, sans-serif', fontWeight: 500, fontSize: '0.92rem', cursor: 'pointer',
          }}>
            <span>{darkMode ? '☀️' : '🌙'}</span>
            {darkMode ? 'Light Mode' : 'Dark Mode'}
            <span style={{ marginLeft: 'auto', width: '36px', height: '20px', background: darkMode ? '#F97316' : '#94A3B8', borderRadius: '10px', position: 'relative', transition: 'background 0.2s' }}>
              <span style={{ position: 'absolute', top: '2px', left: darkMode ? '18px' : '2px', width: '16px', height: '16px', background: 'white', borderRadius: '50%', transition: 'left 0.2s' }} />
            </span>
          </button>
          <button onClick={handleLogout} style={{
            width: '100%', display: 'flex', alignItems: 'center', gap: '12px',
            padding: '11px 14px', borderRadius: '12px', border: 'none',
            background: 'rgba(239,68,68,0.1)', color: '#FCA5A5',
            fontFamily: 'Outfit, sans-serif', fontWeight: 500, fontSize: '0.92rem', cursor: 'pointer',
          }}>
            <span>🚪</span> Sign Out
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div style={{ flex: 1, marginLeft: '260px', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        {/* Top bar */}
        <header style={{
          height: '64px',
          background: darkMode ? 'rgba(10,22,40,0.9)' : 'rgba(255,255,255,0.9)',
          backdropFilter: 'blur(20px)',
          borderBottom: `1px solid ${borderColor}`,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '0 28px', position: 'sticky', top: 0, zIndex: 100,
          boxShadow: darkMode ? 'none' : '0 2px 20px rgba(0,0,0,0.06)',
        }}>
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="mobile-menu-btn"
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: textColor, display: 'none', marginRight: '12px' }}
          >
            <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M4 6h16M4 12h16M4 18h16"/>
            </svg>
          </button>
          <div style={{ color: subTextColor, fontFamily: 'Outfit, sans-serif', fontSize: '0.9rem' }}>
            Welcome back, <span style={{ color: textColor, fontWeight: 600 }}>{profile?.full_name?.split(' ')[0]}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <Link href="/calculator" style={{ color: '#F97316', fontFamily: 'Outfit, sans-serif', fontSize: '0.82rem', textDecoration: 'none', background: 'rgba(249,115,22,0.1)', border: '1px solid rgba(249,115,22,0.25)', borderRadius: '50px', padding: '6px 14px', fontWeight: 600 }}>
              🧮 Calculator
            </Link>
            {profile && <NotificationBell userId={profile.id} />}
          </div>
        </header>

        <main style={{ flex: 1, padding: '28px', color: textColor }}>
          {children}
        </main>
      </div>

      <style>{`
        @media (min-width: 1024px) {
          .lg-sidebar { left: 0 !important; }
          .mobile-menu-btn { display: none !important; }
          .mobile-overlay { display: none !important; }
        }
        @media (max-width: 1023px) {
          .lg-sidebar { }
          div[style*="marginLeft: 260px"] { margin-left: 0 !important; }
          .mobile-menu-btn { display: block !important; }
          .mobile-overlay { display: block !important; }
        }
      `}</style>
    </div>
  );
}
