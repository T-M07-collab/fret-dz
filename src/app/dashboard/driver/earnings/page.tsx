'use client';
import { useEffect, useState } from 'react';
import { auth } from '@/lib/auth';
import { getDeliveredShipmentsByDriver } from '@/lib/db';
import { store } from '@/lib/store';
import { supabase, type Shipment } from '@/lib/supabase';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function DriverEarningsPage() {
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      const { data: { user: authUser } } = await supabase.auth.getUser();
      if (!authUser) {
        setLoading(false);
        return;
      }
      
      if (authUser.email === 'driver@demo.dz') {
        // Return demo data for driver earnings
        const demoShipments = store.getAllShipments().filter(s => s.driver_id === authUser.id && s.status === 'delivered');
        setShipments(demoShipments as any);
        setLoading(false);
        return;
      }
      
      const user = await auth.getCurrentUser();
      if (!user) {
        setLoading(false);
        return;
      }
      
      getDeliveredShipmentsByDriver(user.id).then(data => {
        setShipments(data);
        setLoading(false);
      });
    };
    
    loadData();
  }, []);

  const totalEarnings = shipments.reduce((a, s) => a + (s.commission ?? 0), 0);
  const now = new Date();
  const thisMonth = shipments.filter(s => {
    const d = new Date(s.created_at ?? '');
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });
  const monthlyEarnings = thisMonth.reduce((a, s) => a + (s.commission ?? 0), 0);

  // Monthly chart data
  const monthlyData = (() => {
    const months: Record<string, { month: string; earnings: number; deliveries: number }> = {};
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      months[key] = { month: d.toLocaleString('default', { month: 'short' }), earnings: 0, deliveries: 0 };
    }
    shipments.forEach(s => {
      if (!s.created_at) return;
      const d = new Date(s.created_at ?? '');
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      if (months[key]) { months[key].earnings += s.commission ?? 0; months[key].deliveries++; }
    });
    return Object.values(months);
  })();

  return (
    <div>
      <h1 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: '1.8rem', marginBottom: '6px' }}>💰 Earnings</h1>
      <p className="dash-text-sub" style={{ fontSize: '0.92rem', marginBottom: '28px' }}>Your delivery commissions and payment history</p>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', marginBottom: '28px' }}>
        {[
          { label: 'Total Earnings', value: `${totalEarnings.toLocaleString('fr-DZ')} DZD`, icon: '💰', color: '#22C55E' },
          { label: 'This Month', value: `${monthlyEarnings.toLocaleString('fr-DZ')} DZD`, icon: '📅', color: '#F97316' },
          { label: 'Total Deliveries', value: shipments.length, icon: '✅', color: '#60A5FA' },
          { label: 'Avg. Per Delivery', value: shipments.length ? `${Math.round(totalEarnings / shipments.length).toLocaleString('fr-DZ')} DZD` : '—', icon: '📊', color: '#A78BFA' },
        ].map(s => (
          <div key={s.label} className="dash-card" style={{ padding: '20px' }}>
            <div style={{ fontSize: '1.8rem', marginBottom: '10px' }}>{s.icon}</div>
            <div style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: '1.4rem', color: s.color }}>{loading ? '—' : s.value}</div>
            <div className="dash-text-muted" style={{ fontSize: '0.82rem', marginTop: '4px' }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Chart */}
      <div className="dash-card" style={{ padding: '24px', marginBottom: '28px' }}>
        <h2 className="dash-text" style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '1rem', marginBottom: '20px' }}>📈 Monthly Earnings (DZD)</h2>
        <ResponsiveContainer width="100%" height={200}>
          <AreaChart data={monthlyData} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
            <defs>
              <linearGradient id="earnGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#22C55E" stopOpacity={0.35}/><stop offset="95%" stopColor="#22C55E" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--dash-chart-grid)" />
            <XAxis dataKey="month" tick={{ fill: 'var(--dash-chart-tick)', fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: 'var(--dash-chart-tick)', fontSize: 12 }} axisLine={false} tickLine={false} />
            <Tooltip
              contentStyle={{ background: 'var(--dash-tooltip-bg)', border: '1px solid rgba(34,197,94,0.3)', borderRadius: '10px', color: 'var(--dash-text)', fontSize: '0.85rem' }}
              formatter={(v) => [`${Number(v ?? 0).toLocaleString('fr-DZ')} DZD`, 'Earnings']}
            />
            <Area type="monotone" dataKey="earnings" stroke="#22C55E" strokeWidth={2.5} fill="url(#earnGrad)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* History Table */}
      <div className="dash-card" style={{ overflow: 'hidden' }}>
        <div className="dash-border-b" style={{ padding: '18px 24px' }}>
          <h2 className="dash-text" style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '1rem' }}>Payment History</h2>
        </div>
        {loading ? (
          <div className="dash-text-faint" style={{ padding: '40px', textAlign: 'center' }}>Loading…</div>
        ) : shipments.length === 0 ? (
          <div style={{ padding: '48px', textAlign: 'center' }}>
            <div style={{ fontSize: '3rem', marginBottom: '12px' }}>💸</div>
            <p className="dash-text-muted" style={{ fontFamily: 'Outfit, sans-serif' }}>No completed deliveries yet.</p>
          </div>
        ) : shipments.map(s => (
          <div key={s.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 24px', borderBottom: '1px solid var(--dash-border-soft)', transition: 'background 0.2s' }}
            onMouseEnter={e => (e.currentTarget.style.background = 'var(--dash-row-hover)')}
            onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <div style={{ width: '38px', height: '38px', background: 'rgba(34,197,94,0.1)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem', flexShrink: 0 }}>✅</div>
              <div>
                <div className="dash-text" style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: '0.9rem' }}>{s.tracking_code}</div>
                <div className="dash-text-faint" style={{ fontSize: '0.78rem', marginTop: '2px' }}>
                  {s.from_wilaya_name ?? '—'} → {s.to_wilaya_name ?? '—'}
                </div>
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '1rem', color: '#22C55E' }}>+{(s.commission ?? 0).toLocaleString('fr-DZ')} DZD</div>
              <div className="dash-text-faint" style={{ fontSize: '0.75rem', marginTop: '2px' }}>{s.created_at ? new Date(s.created_at).toLocaleDateString('fr-DZ') : '—'}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
