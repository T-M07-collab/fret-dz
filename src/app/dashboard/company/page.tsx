'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { auth } from '@/lib/auth';
import { getShipmentsByCompany } from '@/lib/db';
import { store } from '@/lib/store';
import { supabase, type Shipment, type Profile } from '@/lib/supabase';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell,
} from 'recharts';

const STATUS_COLORS: Record<string, string> = {
  pending: '#94A3B8', accepted: '#60A5FA', picked_up: '#FDBA74',
  in_transit: '#F97316', near_destination: '#A78BFA', delivered: '#22C55E', cancelled: '#EF4444',
};
const STATUS_LABELS: Record<string, string> = {
  pending: 'Pending', accepted: 'Accepted', picked_up: 'Picked Up',
  in_transit: 'In Transit', near_destination: 'Near Destination', delivered: 'Delivered', cancelled: 'Cancelled',
};

export default function CompanyDashboard() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [shipments, setShipments] = useState<Shipment[]>([]);

  async function loadShipments(userId: string) {
    // Check if this is a demo user
    const { data: { user: authUser } } = await supabase.auth.getUser();
    if (authUser?.email === 'company@demo.dz') {
      // Return demo shipments for company dashboard
      const data = store.getAllShipments().filter(s => s.company_id === authUser.id);
      setShipments(data as any);
      return;
    }
    
    const data = await getShipmentsByCompany(userId);
    setShipments(data);
  }

  useEffect(() => {
    let channel: ReturnType<typeof supabase['channel']> | null = null;

    auth.getCurrentUser().then(user => {
      if (!user) return;
      setProfile(user);
      loadShipments(user.id);

      // Supabase Realtime for live shipment updates
      channel = supabase
        .channel(`company-shipments:${user.id}`)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'shipments', filter: `company_id=eq.${user.id}` },
          () => loadShipments(user.id)
        );

      channel.subscribe();
    });

    return () => {
      if (channel) {
        supabase.removeChannel(channel);
      }
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const active = shipments.filter(s => !['delivered', 'cancelled'].includes(s.status));
  const delivered = shipments.filter(s => s.status === 'delivered').length;
  const totalSpent = shipments.reduce((a, s) => a + (s.price ?? 0), 0);
  const successRate = shipments.length > 0 ? Math.round((delivered / shipments.length) * 100) : 0;

  const monthlyData = (() => {
    const months: Record<string, { month: string; shipments: number; spent: number }> = {};
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      months[key] = { month: d.toLocaleString('default', { month: 'short' }), shipments: 0, spent: 0 };
    }
    shipments.forEach(s => {
      if (!s.created_at) return;
      const d = new Date(s.created_at);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      if (months[key]) { months[key].shipments++; months[key].spent += s.price ?? 0; }
    });
    return Object.values(months);
  })();

  const statusDist = Object.entries(
    shipments.reduce((acc, s) => { acc[s.status] = (acc[s.status] ?? 0) + 1; return acc; }, {} as Record<string, number>)
  ).map(([status, count]) => ({ name: STATUS_LABELS[status] ?? status, value: count, color: STATUS_COLORS[status] ?? '#94A3B8' }));

  const stats = [
    { label: 'Active Shipments', value: active.length, icon: '🚚', color: '#F97316', trend: 'In progress' },
    { label: 'Total Delivered', value: delivered, icon: '✅', color: '#22C55E', trend: `${successRate}% success rate` },
    { label: 'Total Spent', value: `${totalSpent.toLocaleString('fr-DZ')} DZD`, icon: '💰', color: '#60A5FA', trend: 'Platform GMV' },
    { label: 'All Shipments', value: shipments.length, icon: '📦', color: '#A78BFA', trend: 'Total orders' },
  ];

  return (
    <div>
      <div style={{ marginBottom: '28px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: '1.8rem', color: 'inherit', marginBottom: '6px' }}>Company Dashboard</h1>
          <p className="dash-text-sub" style={{ fontSize: '0.92rem' }}>{profile?.company_name ?? profile?.full_name} — manage your shipments</p>
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <Link href="/dashboard/company/new-shipment" className="btn-primary" style={{ display: 'inline-flex', padding: '10px 20px', fontSize: '0.9rem' }}>
            📦 New Shipment
          </Link>
          <Link href="/dashboard/chat" style={{ background: 'var(--dash-card-hover)', border: '1px solid var(--dash-border)', borderRadius: '50px', padding: '10px 20px', color: 'var(--dash-text-muted)', textDecoration: 'none', fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: '0.9rem', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            💬 Chat
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '28px' }}>
        {stats.map(s => (
          <div key={s.label} className="dash-card" style={{ padding: '20px', position: 'relative', overflow: 'hidden' }}
            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.transform = 'translateY(-2px)'; (e.currentTarget as HTMLElement).style.boxShadow = `0 8px 30px ${s.color}20`; }}
            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.transform = 'translateY(0)'; (e.currentTarget as HTMLElement).style.boxShadow = ''; }}
          >
            <div style={{ position: 'absolute', top: '-15px', right: '-15px', width: '80px', height: '80px', background: `${s.color}15`, borderRadius: '50%' }} />
            <div style={{ fontSize: '1.8rem', marginBottom: '10px' }}>{s.icon}</div>
            <div style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: '1.5rem', color: s.color }}>{s.value}</div>
            <div className="dash-text" style={{ fontSize: '0.85rem', marginTop: '4px', fontWeight: 600 }}>{s.label}</div>
            <div className="dash-text-muted" style={{ fontSize: '0.75rem', marginTop: '3px' }}>{s.trend}</div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '20px', marginBottom: '28px' }}>
        <div className="dash-card" style={{ padding: '20px' }}>
          <h2 className="dash-text" style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '1rem', marginBottom: '20px' }}>📈 Shipments Over Time</h2>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={monthlyData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="shipGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#F97316" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#F97316" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--dash-chart-grid)" />
              <XAxis dataKey="month" tick={{ fill: 'var(--dash-chart-tick)', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'var(--dash-chart-tick)', fontSize: 12 }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip contentStyle={{ background: 'var(--dash-tooltip-bg)', border: '1px solid rgba(249,115,22,0.3)', borderRadius: '10px', color: 'var(--dash-text)', fontSize: '0.85rem' }} />
              <Area type="monotone" dataKey="shipments" stroke="#F97316" strokeWidth={2} fill="url(#shipGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="dash-card" style={{ padding: '20px' }}>
          <h2 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '1rem', color: 'inherit', marginBottom: '16px' }}>📊 Status Breakdown</h2>
          {statusDist.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={130}>
                <PieChart>
                  <Pie data={statusDist} cx="50%" cy="50%" innerRadius={40} outerRadius={60} paddingAngle={3} dataKey="value">
                    {statusDist.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: 'var(--dash-tooltip-bg)', border: '1px solid rgba(249,115,22,0.3)', borderRadius: '10px', color: 'var(--dash-text)', fontSize: '0.82rem' }} />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', marginTop: '8px' }}>
                {statusDist.map(d => (
                  <div key={d.name} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.78rem' }}>
                    <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: d.color, flexShrink: 0 }} />
                    <span className="dash-text-muted">{d.name}</span>
                    <span className="dash-text" style={{ marginLeft: 'auto', fontWeight: 600 }}>{d.value}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="dash-text-faint" style={{ textAlign: 'center', padding: '40px 0', fontSize: '0.85rem' }}>No data yet</div>
          )}
        </div>
      </div>

      {/* Spending Chart */}
      <div className="dash-card" style={{ padding: '20px', marginBottom: '28px' }}>
        <h2 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '1rem', color: 'inherit', marginBottom: '20px' }}>💰 Monthly Spending (DZD)</h2>
        <ResponsiveContainer width="100%" height={160}>
          <BarChart data={monthlyData} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--dash-chart-grid)" />
            <XAxis dataKey="month" tick={{ fill: 'var(--dash-chart-tick)', fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: 'var(--dash-chart-tick)', fontSize: 12 }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ background: 'var(--dash-tooltip-bg)', border: '1px solid rgba(249,115,22,0.3)', borderRadius: '10px', color: 'var(--dash-text)', fontSize: '0.85rem' }} formatter={(v) => [`${Number(v ?? 0).toLocaleString('fr-DZ')} DZD`, 'Spent']} />
            <Bar dataKey="spent" fill="#60A5FA" radius={[6,6,0,0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Recent Shipments */}
      <div className="dash-card" style={{ overflow: 'hidden', borderRadius: '18px' }}>
        <div className="dash-border-b" style={{ padding: '20px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '1.1rem', color: 'inherit' }}>Recent Shipments</h2>
          <Link href="/dashboard/company/shipments" style={{ color: '#F97316', fontSize: '0.85rem', textDecoration: 'none', fontFamily: 'Outfit, sans-serif' }}>View all →</Link>
        </div>
        {shipments.length === 0 ? (
          <div style={{ padding: '48px', textAlign: 'center' }}>
            <div style={{ fontSize: '3rem', marginBottom: '12px' }}>📭</div>
            <p className="dash-text-faint" style={{ fontFamily: 'Outfit, sans-serif' }}>No shipments yet.</p>
            <Link href="/dashboard/company/new-shipment" style={{ color: '#F97316', textDecoration: 'none', fontFamily: 'Outfit, sans-serif', fontWeight: 600, marginTop: '8px', display: 'block' }}>Book your first shipment →</Link>
          </div>
        ) : (
          shipments.slice(0, 8).map(s => (
            <div key={s.id} className="dash-row dash-border-b" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 24px', transition: 'background 0.2s', flexWrap: 'wrap', gap: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px', minWidth: '200px' }}>
                <div style={{ width: '40px', height: '40px', background: 'rgba(249,115,22,0.1)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', flexShrink: 0 }}>📦</div>
                <div>
                  <div style={{ color: 'inherit', fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: '0.92rem' }}>{s.tracking_code}</div>
                  <div className="dash-text-faint" style={{ fontSize: '0.78rem', marginTop: '2px' }}>
                    {s.from_wilaya_name ?? '—'} → {s.to_wilaya_name ?? '—'}
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                <div className="dash-text-muted" style={{ fontSize: '0.85rem' }}>{s.price ? `${s.price.toLocaleString('fr-DZ')} DZD` : '—'}</div>
                <div style={{ background: `${STATUS_COLORS[s.status]}20`, color: STATUS_COLORS[s.status], border: `1px solid ${STATUS_COLORS[s.status]}40`, borderRadius: '50px', padding: '4px 12px', fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: '0.78rem' }}>
                  {STATUS_LABELS[s.status]}
                </div>
                <Link href={`/track?code=${s.tracking_code}`} style={{ color: '#F97316', fontSize: '0.82rem', textDecoration: 'none', fontFamily: 'Outfit, sans-serif' }}>Track →</Link>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
