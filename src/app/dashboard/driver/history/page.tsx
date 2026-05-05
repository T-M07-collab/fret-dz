'use client';
import { useEffect, useState } from 'react';
import { auth } from '@/lib/auth';
import { getDeliveredShipmentsByDriver } from '@/lib/db';
import { store } from '@/lib/store';
import { supabase, type Shipment } from '@/lib/supabase';

export default function DriverHistoryPage() {
  const [shipments, setShipments] = useState<Shipment[]>([]);

  useEffect(() => {
    const loadData = async () => {
      const { data: { user: authUser } } = await supabase.auth.getUser();
      if (!authUser) return;
      
      if (authUser.email === 'driver@demo.dz') {
        // Return demo data for driver history
        const demoShipments = store.getAllShipments().filter(s => s.driver_id === authUser.id && s.status === 'delivered');
        setShipments(demoShipments as any);
        return;
      }
      
      const user = await auth.getCurrentUser();
      if (!user) return;
      
      getDeliveredShipmentsByDriver(user.id).then(setShipments);
    };
    
    loadData();
  }, []);

  const totalEarnings = shipments.reduce((a, s) => a + (s.commission ?? 0), 0);
  const monthlyEarnings = shipments
    .filter(s => {
      const d = new Date(s.created_at ?? '');
      const now = new Date();
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    })
    .reduce((a, s) => a + (s.commission ?? 0), 0);

  return (
    <div>
      <div style={{ marginBottom: '28px' }}>
        <h1 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: '1.8rem', color: 'inherit', marginBottom: '6px' }}>Delivery History</h1>
        <p className="dash-text-sub" style={{ fontSize: '0.88rem' }}>{shipments.length} completed deliveries</p>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', marginBottom: '28px' }}>
        {[
          { label: 'Total Deliveries', value: shipments.length, icon: '📦', color: '#60A5FA' },
          { label: 'Monthly Earnings', value: `${monthlyEarnings.toLocaleString('fr-DZ')} DZD`, icon: '💰', color: '#22C55E' },
          { label: 'Total Earnings',   value: `${totalEarnings.toLocaleString('fr-DZ')} DZD`, icon: '📈', color: '#F97316' },
        ].map(s => (
          <div key={s.label} className="dash-card" style={{ padding: '20px' }}>
            <div style={{ fontSize: '1.8rem', marginBottom: '10px' }}>{s.icon}</div>
            <div style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: '1.4rem', color: s.color }}>{s.value}</div>
            <div className="dash-text-muted" style={{ fontSize: '0.82rem', marginTop: '4px' }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* History list */}
      <div className="dash-card" style={{ overflow: 'hidden' }}>
        <div className="dash-border-b" style={{ padding: '18px 24px' }}>
          <h2 className="dash-text" style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '1.1rem' }}>Completed Deliveries</h2>
        </div>
        {shipments.length === 0 ? (
          <div style={{ padding: '48px', textAlign: 'center' }}>
            <div style={{ fontSize: '2.5rem', marginBottom: '12px' }}>📭</div>
            <p className="dash-text-muted" style={{ fontFamily: 'Outfit, sans-serif' }}>No deliveries completed yet.</p>
          </div>
        ) : (
          shipments.map(s => (
            <div key={s.id} style={{ padding: '16px 24px', borderBottom: '1px solid var(--dash-border-soft)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', transition: 'background 0.2s' }}
              onMouseEnter={e => (e.currentTarget.style.background = 'var(--dash-row-hover)')}
              onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}  
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <div style={{ width: '42px', height: '42px', background: 'rgba(34,197,94,0.1)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem' }}>✅</div>
                <div>
                  <div className="dash-text" style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '0.92rem' }}>{s.tracking_code}</div>
                  <div className="dash-text-faint" style={{ fontSize: '0.78rem', marginTop: '2px' }}>
                    {s.from_wilaya_name ?? '—'} → {s.to_wilaya_name ?? '—'}
                  </div>
                  <div className="dash-text-faint" style={{ fontSize: '0.72rem', marginTop: '2px' }}>
                    {s.delivered_at ? `Delivered: ${new Date(s.delivered_at).toLocaleString('fr-DZ')}` : `Created: ${s.created_at ? new Date(s.created_at).toLocaleDateString('fr-DZ') : '—'}`}
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                {s.qr_confirmed && <span title="QR Confirmed" style={{ fontSize: '1rem' }}>📱✅</span>}
                {s.proof_photo && <span title="Photo Proof" style={{ fontSize: '1rem' }}>📸</span>}
                {s.signature && <span title="Signature" style={{ fontSize: '1rem' }}>✍️</span>}
                <div style={{ color: '#22C55E', fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '0.9rem' }}>
                  +{(s.commission ?? 0).toLocaleString('fr-DZ')} DZD
                </div>
                <div style={{ background: 'rgba(34,197,94,0.15)', color: '#22C55E', border: '1px solid rgba(34,197,94,0.3)', borderRadius: '50px', padding: '4px 12px', fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: '0.75rem' }}>
                  Delivered
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
