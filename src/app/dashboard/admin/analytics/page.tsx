'use client';
import { useEffect, useState } from 'react';
import { store } from '@/lib/store';
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell,
} from 'recharts';

const COLORS = ['#F97316','#22C55E','#60A5FA','#A78BFA','#EF4444','#FDBA74'];

export default function AdminAnalyticsPage() {
  const [shipmentData, setShipmentData] = useState<{ status: string; price: number | null; commission: number | null; created_at: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [range, setRange] = useState<'6m'|'1y'>('6m');

  useEffect(() => {
    function load() {
      const all = store.getAllShipments();
      setShipmentData(all.map(s => ({
        status: s.status,
        price: s.price ?? null,
        commission: s.commission ?? null,
        created_at: s.created_at,
      })));
      setLoading(false);
    }
    load();
    window.addEventListener('fdz_store_update', load);
    return () => window.removeEventListener('fdz_store_update', load);
  }, []);

  const now = new Date();
  const months = range === '6m' ? 6 : 12;

  const monthly = (() => {
    const m: Record<string, { month: string; shipments: number; revenue: number; commission: number; delivered: number }> = {};
    for (let i = months - 1; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;
      m[key] = { month: d.toLocaleString('default', { month: 'short' }), shipments: 0, revenue: 0, commission: 0, delivered: 0 };
    }
    shipmentData.forEach(s => {
      const d = new Date(s.created_at);
      const key = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;
      if (m[key]) {
        m[key].shipments++;
        m[key].revenue += s.price ?? 0;
        m[key].commission += s.commission ?? 0;
        if (s.status === 'delivered') m[key].delivered++;
      }
    });
    return Object.values(m);
  })();

  const statusDist = Object.entries(
    shipmentData.reduce((acc, s) => { acc[s.status] = (acc[s.status] ?? 0) + 1; return acc; }, {} as Record<string, number>)
  ).map(([name, value]) => ({ name: name.replace('_',' ').toUpperCase(), value }));

  const totalRevenue = shipmentData.reduce((a, s) => a + (s.price ?? 0), 0);
  const totalCommission = shipmentData.reduce((a, s) => a + (s.commission ?? 0), 0);
  const successRate = shipmentData.length ? Math.round((shipmentData.filter(s => s.status === 'delivered').length / shipmentData.length) * 100) : 0;

  const chartTooltipStyle = {
    background: 'var(--dash-tooltip-bg)',
    border: '1px solid rgba(249,115,22,0.3)',
    borderRadius: '10px',
    color: 'var(--dash-text)',
    fontSize: '0.85rem',
  };

  return (
    <div>
      <div style={{ marginBottom: '28px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: '1.8rem', marginBottom: '6px' }}>📈 Analytics</h1>
          <p className="dash-text-sub" style={{ fontSize: '0.92rem' }}>Platform performance &amp; revenue insights</p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          {(['6m','1y'] as const).map(r => (
            <button key={r} onClick={() => setRange(r)} style={{
              padding: '8px 18px', borderRadius: '50px',
              border: `1px solid ${range===r ? 'rgba(249,115,22,0.5)' : 'var(--dash-border)'}`,
              background: range===r ? 'rgba(249,115,22,0.15)' : 'transparent',
              color: range===r ? '#F97316' : 'var(--dash-text-muted)',
              fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer',
            }}>{r === '6m' ? '6 Months' : '1 Year'}</button>
          ))}
        </div>
      </div>

      {/* KPI row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px,1fr))', gap: '16px', marginBottom: '24px' }}>
        {[
          { label: 'Total Shipments', value: shipmentData.length, icon: '📦', color: '#F97316' },
          { label: 'Total Revenue', value: `${totalRevenue.toLocaleString('fr-DZ')} DZD`, icon: '💰', color: '#22C55E' },
          { label: 'Commission', value: `${totalCommission.toLocaleString('fr-DZ')} DZD`, icon: '📈', color: '#A78BFA' },
          { label: 'Success Rate', value: `${successRate}%`, icon: '✅', color: '#60A5FA' },
        ].map(s => (
          <div key={s.label} className="dash-card" style={{ padding: '20px' }}>
            <div style={{ fontSize: '1.6rem', marginBottom: '8px' }}>{s.icon}</div>
            <div style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: '1.4rem', color: s.color }}>{loading ? '—' : s.value}</div>
            <div className="dash-text-muted" style={{ fontSize: '0.82rem', marginTop: '4px' }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Revenue & Commission Area Chart */}
      <div className="dash-card" style={{ padding: '24px', marginBottom: '20px' }}>
        <h2 className="dash-text" style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '1rem', marginBottom: '20px' }}>💰 Revenue vs Commission</h2>
        <ResponsiveContainer width="100%" height={230}>
          <AreaChart data={monthly} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
            <defs>
              <linearGradient id="r" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#22C55E" stopOpacity={0.3}/><stop offset="95%" stopColor="#22C55E" stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="c" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#A78BFA" stopOpacity={0.3}/><stop offset="95%" stopColor="#A78BFA" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--dash-chart-grid)" />
            <XAxis dataKey="month" tick={{ fill: 'var(--dash-chart-tick)', fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: 'var(--dash-chart-tick)', fontSize: 12 }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={chartTooltipStyle} />
            <Area type="monotone" dataKey="revenue" stroke="#22C55E" strokeWidth={2} fill="url(#r)" name="Revenue" />
            <Area type="monotone" dataKey="commission" stroke="#A78BFA" strokeWidth={2} fill="url(#c)" name="Commission" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '20px', marginBottom: '20px' }}>
        {/* Shipments + Delivered Line Chart */}
        <div className="dash-card" style={{ padding: '24px' }}>
          <h2 className="dash-text" style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '1rem', marginBottom: '20px' }}>🚚 Shipments vs Delivered</h2>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={monthly} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--dash-chart-grid)" />
              <XAxis dataKey="month" tick={{ fill: 'var(--dash-chart-tick)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'var(--dash-chart-tick)', fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip contentStyle={chartTooltipStyle} />
              <Line type="monotone" dataKey="shipments" stroke="#F97316" strokeWidth={2.5} dot={false} name="Shipments" />
              <Line type="monotone" dataKey="delivered" stroke="#22C55E" strokeWidth={2.5} dot={false} name="Delivered" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Status Pie Chart */}
        <div className="dash-card" style={{ padding: '24px' }}>
          <h2 className="dash-text" style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '1rem', marginBottom: '16px' }}>📊 Status Distribution</h2>
          {statusDist.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={140}>
                <PieChart>
                  <Pie data={statusDist} cx="50%" cy="50%" innerRadius={45} outerRadius={65} paddingAngle={3} dataKey="value">
                    {statusDist.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={chartTooltipStyle} />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', marginTop: '8px' }}>
                {statusDist.map((d, i) => (
                  <div key={d.name} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.78rem' }}>
                    <div style={{ width: '9px', height: '9px', borderRadius: '50%', background: COLORS[i % COLORS.length], flexShrink: 0 }} />
                    <span className="dash-text-muted" style={{ flex: 1 }}>{d.name}</span>
                    <span className="dash-text" style={{ fontWeight: 700 }}>{d.value}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="dash-text-faint" style={{ textAlign: 'center', padding: '40px 0', fontSize: '0.85rem' }}>No data yet</div>
          )}
        </div>
      </div>

      {/* Monthly Bar */}
      <div className="dash-card" style={{ padding: '24px' }}>
        <h2 className="dash-text" style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '1rem', marginBottom: '20px' }}>📦 Monthly Shipment Volume</h2>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={monthly} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--dash-chart-grid)" />
            <XAxis dataKey="month" tick={{ fill: 'var(--dash-chart-tick)', fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: 'var(--dash-chart-tick)', fontSize: 12 }} axisLine={false} tickLine={false} allowDecimals={false} />
            <Tooltip contentStyle={chartTooltipStyle} />
            <Bar dataKey="shipments" fill="#F97316" radius={[6,6,0,0]} name="Shipments" />
            <Bar dataKey="delivered" fill="#22C55E" radius={[6,6,0,0]} name="Delivered" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
