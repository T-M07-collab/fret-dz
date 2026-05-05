'use client';
import { useEffect, useState } from 'react';
import { getAllShipments, getAllProfiles } from '@/lib/db';
import { store } from '@/lib/store';
import { supabase, type Profile } from '@/lib/supabase';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import Link from 'next/link';

export default function AdminDashboard() {
  const [stats, setStats] = useState({ users: 0, companies: 0, drivers: 0, shipments: 0, revenue: 0, commission: 0, pending: 0, delivered: 0 });
  const [recentUsers, setRecentUsers] = useState<Profile[]>([]);
  const [monthlyData, setMonthlyData] = useState<{ month: string; shipments: number; revenue: number; commission: number }[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    // Check if this is a demo admin user
    const { data: { user: authUser } } = await supabase.auth.getUser();
    if (authUser?.email === 'admin@demo.dz') {
      // Return demo data for admin dashboard
      const allShipments = store.getAllShipments();
      const allUsers = store.getUserByEmail('company@demo.dz') && store.getUserByEmail('driver@demo.dz') && store.getUserByEmail('admin@demo.dz') 
        ? [store.getUserByEmail('company@demo.dz')!, store.getUserByEmail('driver@demo.dz')!, store.getUserByEmail('admin@demo.dz')!]
        : [];
      
      const companies = allUsers.filter(u => u.role === 'company').length;
      const drivers = allUsers.filter(u => u.role === 'driver').length;
      const revenue = allShipments.reduce((a, s) => a + (s.price ?? 0), 0);
      const commission = allShipments.reduce((a, s) => a + (s.commission ?? 0), 0);
      const pending = allShipments.filter(s => s.status === 'pending').length;
      const delivered = allShipments.filter(s => s.status === 'delivered').length;
      setStats({ users: allUsers.length, companies, drivers, shipments: allShipments.length, revenue, commission, pending, delivered });

      const now = new Date();
      const months: Record<string, { month: string; shipments: number; revenue: number; commission: number }> = {};
      for (let i = 5; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        months[key] = { month: d.toLocaleString('default', { month: 'short' }), shipments: 0, revenue: 0, commission: 0 };
      }
      allShipments.forEach(s => {
        if (!s.created_at) return;
        const d = new Date(s.created_at);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        if (months[key]) { months[key].shipments++; months[key].revenue += s.price ?? 0; months[key].commission += s.commission ?? 0; }
      });
      setMonthlyData(Object.values(months));

      const sorted = [...allUsers].sort((a, b) => new Date(b.created_at ?? 0).getTime() - new Date(a.created_at ?? 0).getTime());
      setRecentUsers(sorted.slice(0, 6));
      setLoading(false);
      return;
    }
    
    const [allShipments, allUsers] = await Promise.all([getAllShipments(), getAllProfiles()]);
    const companies = allUsers.filter(u => u.role === 'company').length;
    const drivers = allUsers.filter(u => u.role === 'driver').length;
    const revenue = allShipments.reduce((a, s) => a + (s.price ?? 0), 0);
    const commission = allShipments.reduce((a, s) => a + (s.commission ?? 0), 0);
    const pending = allShipments.filter(s => s.status === 'pending').length;
    const delivered = allShipments.filter(s => s.status === 'delivered').length;
    setStats({ users: allUsers.length, companies, drivers, shipments: allShipments.length, revenue, commission, pending, delivered });

    const now = new Date();
    const months: Record<string, { month: string; shipments: number; revenue: number; commission: number }> = {};
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      months[key] = { month: d.toLocaleString('default', { month: 'short' }), shipments: 0, revenue: 0, commission: 0 };
    }
    allShipments.forEach(s => {
      if (!s.created_at) return;
      const d = new Date(s.created_at);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      if (months[key]) { months[key].shipments++; months[key].revenue += s.price ?? 0; months[key].commission += s.commission ?? 0; }
    });
    setMonthlyData(Object.values(months));

    const sorted = [...allUsers].sort((a, b) => new Date(b.created_at ?? 0).getTime() - new Date(a.created_at ?? 0).getTime());
    setRecentUsers(sorted.slice(0, 6));
    setLoading(false);
  }

  useEffect(() => {
    load();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const ROLE_ICON: Record<string, string> = { company: '🏢', driver: '🚚', admin: '🛡️' };
  const statCards = [
    { label: 'Total Users', value: stats.users, icon: '👥', color: '#60A5FA', sub: `${stats.companies} companies · ${stats.drivers} drivers` },
    { label: 'Total Shipments', value: stats.shipments, icon: '📦', color: '#F97316', sub: `${stats.pending} pending · ${stats.delivered} delivered` },
    { label: 'Platform Revenue', value: `${stats.revenue.toLocaleString('fr-DZ')} DZD`, icon: '💰', color: '#22C55E', sub: 'Total GMV' },
    { label: 'Commission Earned', value: `${stats.commission.toLocaleString('fr-DZ')} DZD`, icon: '📈', color: '#A78BFA', sub: '10% of all orders' },
  ];

  return (
    <div>
      <div style={{ marginBottom: '28px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: '1.8rem', marginBottom: '6px' }}>Admin Dashboard</h1>
          <p className="dash-text-sub" style={{ fontSize: '0.92rem' }}>Platform overview · Live data</p>
        </div>
        <Link href="/dashboard/admin/analytics" style={{ background: 'var(--dash-card-hover)', border: '1px solid var(--dash-border)', borderRadius: '50px', padding: '10px 20px', color: 'var(--dash-text-muted)', textDecoration: 'none', fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: '0.9rem' }}>
          📈 Full Analytics →
        </Link>
      </div>

      {/* Stat Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '28px' }}>
        {statCards.map(s => (
          <div key={s.label} className="dash-card" style={{ padding: '22px', position: 'relative', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', top: '-20px', right: '-20px', width: '90px', height: '90px', background: `${s.color}10`, borderRadius: '50%' }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
              <div style={{ fontSize: '1.8rem' }}>{s.icon}</div>
              <div style={{ background: `${s.color}20`, color: s.color, borderRadius: '8px', padding: '4px 8px', fontSize: '0.72rem', fontFamily: 'Outfit, sans-serif', fontWeight: 700 }}>LIVE</div>
            </div>
            <div style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: '1.5rem', color: s.color, marginBottom: '4px' }}>{loading ? '—' : s.value}</div>
            <div className="dash-text" style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: '0.85rem', marginBottom: '3px' }}>{s.label}</div>
            <div className="dash-text-muted" style={{ fontSize: '0.75rem' }}>{s.sub}</div>
          </div>
        ))}
      </div>

      {/* Revenue Chart */}
      <div className="dash-card" style={{ padding: '20px', marginBottom: '20px' }}>
        <h2 className="dash-text" style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '1rem', marginBottom: '20px' }}>📊 Revenue &amp; Commission (6 Months)</h2>
        <ResponsiveContainer width="100%" height={200}>
          <AreaChart data={monthlyData} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
            <defs>
              <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#22C55E" stopOpacity={0.3}/><stop offset="95%" stopColor="#22C55E" stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="comGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#A78BFA" stopOpacity={0.3}/><stop offset="95%" stopColor="#A78BFA" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--dash-chart-grid)" />
            <XAxis dataKey="month" tick={{ fill: 'var(--dash-chart-tick)', fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: 'var(--dash-chart-tick)', fontSize: 12 }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ background: 'var(--dash-tooltip-bg)', border: '1px solid rgba(249,115,22,0.3)', borderRadius: '10px', color: 'var(--dash-text)', fontSize: '0.85rem' }} />
            <Area type="monotone" dataKey="revenue" stroke="#22C55E" strokeWidth={2} fill="url(#revGrad)" name="Revenue" />
            <Area type="monotone" dataKey="commission" stroke="#A78BFA" strokeWidth={2} fill="url(#comGrad)" name="Commission" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
        {/* Shipments Bar Chart */}
        <div className="dash-card" style={{ padding: '20px' }}>
          <h2 className="dash-text" style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '1rem', marginBottom: '16px' }}>🚚 Monthly Shipments</h2>
          <ResponsiveContainer width="100%" height={150}>
            <BarChart data={monthlyData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--dash-chart-grid)" />
              <XAxis dataKey="month" tick={{ fill: 'var(--dash-chart-tick)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'var(--dash-chart-tick)', fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip contentStyle={{ background: 'var(--dash-tooltip-bg)', border: '1px solid rgba(249,115,22,0.3)', borderRadius: '10px', color: 'var(--dash-text)', fontSize: '0.82rem' }} />
              <Bar dataKey="shipments" fill="#F97316" radius={[5,5,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Quick links */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {[
            { href: '/dashboard/admin/users', icon: '👥', label: 'Manage Users', sub: 'Verify & manage accounts', color: '#60A5FA' },
            { href: '/dashboard/admin/shipments', icon: '📦', label: 'All Shipments', sub: 'Monitor platform orders', color: '#F97316' },
            { href: '/dashboard/admin/analytics', icon: '📈', label: 'Full Analytics', sub: 'Detailed reports & charts', color: '#22C55E' },
            { href: '/dashboard/admin/complaints', icon: '⚠️', label: 'Complaints', sub: 'Handle disputes', color: '#EF4444' },
          ].map(item => (
            <a key={item.href} href={item.href} className="dash-card-sm" style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px', textDecoration: 'none', transition: 'border-color 0.2s' }}
              onMouseEnter={e => (e.currentTarget.style.borderColor = item.color + '50')}
              onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--dash-border)')}>
              <div style={{ width: '34px', height: '34px', background: `${item.color}15`, borderRadius: '9px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem', flexShrink: 0 }}>{item.icon}</div>
              <div>
                <div className="dash-text" style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: '0.88rem' }}>{item.label}</div>
                <div className="dash-text-faint" style={{ fontSize: '0.74rem', marginTop: '2px' }}>{item.sub}</div>
              </div>
            </a>
          ))}
        </div>
      </div>

      {/* Recent Users */}
      <div className="dash-card" style={{ overflow: 'hidden' }}>
        <div className="dash-border-b" style={{ padding: '18px 22px', display: 'flex', justifyContent: 'space-between' }}>
          <h2 className="dash-text" style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '1rem' }}>Recent Users</h2>
          <a href="/dashboard/admin/users" style={{ color: 'var(--dash-text-muted)', fontSize: '0.82rem', textDecoration: 'none', fontFamily: 'Outfit, sans-serif' }}>Manage all →</a>
        </div>
        {recentUsers.map(u => (
          <div key={u.id} className="dash-row dash-border-b" style={{ display: 'flex', alignItems: 'center', gap: '14px', padding: '14px 22px' }}>
            <div style={{ width: '38px', height: '38px', background: 'linear-gradient(135deg, #F97316, #EA6B0A)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Outfit, sans-serif', fontWeight: 800, color: 'white', fontSize: '1rem', flexShrink: 0 }}>
              {u.full_name?.[0]?.toUpperCase()}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="dash-text" style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: '0.88rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{u.full_name}</div>
              <div className="dash-text-faint" style={{ fontSize: '0.75rem' }}>{u.company_name ?? u.vehicle_type ?? 'Profile incomplete'}</div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span>{ROLE_ICON[u.role]}</span>
              <span style={{ background: u.verified ? 'rgba(34,197,94,0.15)' : 'rgba(249,115,22,0.15)', color: u.verified ? '#22C55E' : '#F97316', border: `1px solid ${u.verified ? 'rgba(34,197,94,0.3)' : 'rgba(249,115,22,0.3)'}`, borderRadius: '50px', padding: '3px 10px', fontSize: '0.72rem', fontFamily: 'Outfit, sans-serif', fontWeight: 700 }}>
                {u.verified ? 'Verified' : 'Pending'}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
