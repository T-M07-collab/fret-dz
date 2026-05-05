'use client';
import { useEffect, useState } from 'react';
import { auth } from '@/lib/auth';
import { store, type Shipment } from '@/lib/store';

export default function CompanyHistoryPage() {
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    let mounted = true;

    async function refreshHistory() {
      const user = await auth.getCurrentUser();
      if (!mounted || !user) return;
      const all = store.getShipmentsByCompany(user.id);
      setShipments(all.filter(s => ['delivered', 'cancelled'].includes(s.status)));
    }

    refreshHistory();
    const timer = setInterval(refreshHistory, 5000);
    return () => {
      mounted = false;
      clearInterval(timer);
    };
  }, []);

  const filtered = shipments.filter(s =>
    !search ||
    s.tracking_code.toLowerCase().includes(search.toLowerCase()) ||
    (s.from_wilaya_name ?? '').toLowerCase().includes(search.toLowerCase()) ||
    (s.to_wilaya_name ?? '').toLowerCase().includes(search.toLowerCase())
  );

  const totalDelivered = shipments.filter(s => s.status === 'delivered').length;
  const totalSpent = shipments.filter(s => s.status === 'delivered').reduce((a, s) => a + (s.price ?? 0), 0);

  function exportCSV() {
    const headers = ['Tracking Code', 'Status', 'From', 'To', 'Qty', 'Weight (kg)', 'Price (DZD)', 'Driver', 'Delivered At'];
    const rows = filtered.map(s => [
      s.tracking_code, s.status,
      s.from_wilaya_name ?? '', s.to_wilaya_name ?? '',
      s.quantity ?? '', s.weight_kg ?? '', s.price ?? '',
      s.driver_name ?? '', s.delivered_at?.split('T')[0] ?? '',
    ]);
    const csv = [headers, ...rows].map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'shipment-history.csv'; a.click();
  }

  return (
    <div>
      <div style={{ marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: '1.8rem', color: 'inherit', marginBottom: '6px' }}>Shipment History</h1>
          <p className="dash-text-sub" style={{ fontSize: '0.88rem' }}>Completed and cancelled shipments</p>
        </div>
        <button onClick={exportCSV} style={{ background: 'rgba(96,165,250,0.12)', border: '1px solid rgba(96,165,250,0.3)', borderRadius: '50px', padding: '10px 20px', color: '#60A5FA', fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: '0.88rem', cursor: 'pointer' }}>
          ⬇️ Export CSV
        </button>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', marginBottom: '24px' }}>
        {[
          { label: 'Total Delivered', value: totalDelivered, icon: '✅', color: '#22C55E' },
          { label: 'Cancelled', value: shipments.filter(s => s.status === 'cancelled').length, icon: '❌', color: '#EF4444' },
          { label: 'Total Spent', value: `${totalSpent.toLocaleString('fr-DZ')} DZD`, icon: '💰', color: '#60A5FA' },
        ].map(s => (
          <div key={s.label} className="dash-card" style={{ padding: '20px' }}>
            <div style={{ fontSize: '1.8rem', marginBottom: '10px' }}>{s.icon}</div>
            <div style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: '1.4rem', color: s.color }}>{s.value}</div>
            <div className="dash-text-muted" style={{ fontSize: '0.82rem', marginTop: '4px' }}>{s.label}</div>
          </div>
        ))}
      </div>

      <div style={{ marginBottom: '20px' }}>
        <input value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search tracking code or wilaya…"
          className="dash-input"
          style={{ width: '100%', padding: '12px 16px', fontSize: '0.9rem', borderRadius: '12px', boxSizing: 'border-box' as const }} />
      </div>

      <div className="dash-card" style={{ overflow: 'hidden' }}>
        {filtered.length === 0 ? (
          <div style={{ padding: '48px', textAlign: 'center' }}>
            <div style={{ fontSize: '2.5rem', marginBottom: '12px' }}>📭</div>
            <p className="dash-text-muted" style={{ fontFamily: 'Outfit, sans-serif' }}>No history yet.</p>
          </div>
        ) : (
          filtered.map(s => (
            <div key={s.id} style={{ padding: '16px 24px', borderBottom: '1px solid var(--dash-border-soft)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', transition: 'background 0.2s' }}
              onMouseEnter={e => (e.currentTarget.style.background = 'var(--dash-row-hover)')}
              onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}  
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <div style={{ width: '42px', height: '42px', background: s.status === 'delivered' ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem' }}>
                  {s.status === 'delivered' ? '✅' : '❌'}
                </div>
                <div>
                  <div className="dash-text" style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '0.92rem' }}>{s.tracking_code}</div>
                  <div className="dash-text-faint" style={{ fontSize: '0.78rem', marginTop: '2px' }}>
                    {s.from_wilaya_name ?? '—'} → {s.to_wilaya_name ?? '—'}
                  </div>
                  <div className="dash-text-faint" style={{ fontSize: '0.72rem', marginTop: '2px' }}>
                    {s.delivered_at ? `Delivered: ${new Date(s.delivered_at).toLocaleString('fr-DZ')}` : s.created_at ? new Date(s.created_at).toLocaleDateString('fr-DZ') : '—'}
                    {s.driver_name ? ` · ${s.driver_name}` : ''}
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                {s.qr_confirmed && <span title="QR Confirmed">📱✅</span>}
                {s.proof_photo  && <span title="Photo Proof">📸</span>}
                {s.signature    && <span title="Signature">✍️</span>}
                <span className="dash-text-muted" style={{ fontSize: '0.85rem' }}>{s.price ? `${s.price.toLocaleString('fr-DZ')} DZD` : '—'}</span>
                <div style={{
                  background: s.status === 'delivered' ? 'rgba(34,197,94,0.15)' : 'rgba(239,68,68,0.15)',
                  color: s.status === 'delivered' ? '#22C55E' : '#EF4444',
                  border: `1px solid ${s.status === 'delivered' ? 'rgba(34,197,94,0.3)' : 'rgba(239,68,68,0.3)'}`,
                  borderRadius: '50px', padding: '4px 12px',
                  fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: '0.75rem',
                }}>
                  {s.status === 'delivered' ? 'Delivered' : 'Cancelled'}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
