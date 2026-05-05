'use client';
import { useEffect, useState } from 'react';
import { getAllShipments, updateShipmentStatus } from '@/lib/db';
import { store } from '@/lib/store';
import { supabase, type Shipment } from '@/lib/supabase';

const STATUS_COLORS: Record<string, string> = {
  pending: '#94A3B8', accepted: '#60A5FA', picked_up: '#FDBA74',
  in_transit: '#F97316', near_destination: '#A78BFA', delivered: '#22C55E', cancelled: '#EF4444',
};
const STATUS_LABELS: Record<string, string> = {
  pending: 'Pending', accepted: 'Accepted', picked_up: 'Picked Up',
  in_transit: 'In Transit', near_destination: 'Near Destination', delivered: 'Delivered', cancelled: 'Cancelled',
};

export default function AdminShipmentsPage() {
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Shipment | null>(null);

  useEffect(() => {
    loadShipments();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function loadShipments() {
    setLoading(true);
    
    // Check if this is a demo admin user
    const { data: { user: authUser } } = await supabase.auth.getUser();
    if (authUser?.email === 'admin@demo.dz') {
      // Return demo shipments for admin dashboard
      const demoShipments = store.getAllShipments();
      setShipments(demoShipments as any);
      setLoading(false);
      return;
    }
    
    const data = await getAllShipments();
    setShipments(data);
    setLoading(false);
  }

  async function cancelShipment(id: number) {
    if (!confirm('Cancel this shipment?')) return;
    
    // Check if this is a demo admin user
    const { data: { user: authUser } } = await supabase.auth.getUser();
    if (authUser?.email === 'admin@demo.dz') {
      // For demo users, just update local state
      setShipments(prev => prev.map(s => s.id === id ? { ...s, status: 'cancelled' as const } : s));
      return;
    }
    
    await updateShipmentStatus(id, 'cancelled');
    setShipments(prev => prev.map(s => s.id === id ? { ...s, status: 'cancelled' as const } : s));
  }

  const filtered = shipments
    .filter(s => filter === 'all' || s.status === filter)
    .filter(s => !search || s.tracking_code.toLowerCase().includes(search.toLowerCase()) || s.client_name.toLowerCase().includes(search.toLowerCase()) || (s.from_wilaya_name ?? '').toLowerCase().includes(search.toLowerCase()) || (s.to_wilaya_name ?? '').toLowerCase().includes(search.toLowerCase()));

  const totalRevenue = shipments.reduce((a, s) => a + (s.price ?? 0), 0);
  const totalCommission = shipments.reduce((a, s) => a + (s.commission ?? 0), 0);

  return (
    <div>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: '1.8rem', marginBottom: '6px' }}>All Shipments</h1>
        <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
          <span className="dash-text-muted" style={{ fontSize: '0.88rem' }}>{shipments.length} total shipments</span>
          <span style={{ color: '#22C55E', fontSize: '0.88rem', fontFamily: 'Outfit, sans-serif', fontWeight: 600 }}>GMV: {totalRevenue.toLocaleString('fr-DZ')} DZD</span>
          <span style={{ color: '#F97316', fontSize: '0.88rem', fontFamily: 'Outfit, sans-serif', fontWeight: 600 }}>Commission: {totalCommission.toLocaleString('fr-DZ')} DZD</span>
        </div>
      </div>

      <div style={{ position: 'relative', marginBottom: '14px', display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: '220px' }}>
          <span style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--dash-text-faint)' }}>🔍</span>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by tracking, client, or route…"
            className="dash-input"
            style={{ width: '100%', padding: '11px 14px 11px 40px', fontSize: '0.9rem', borderRadius: '12px' }} />
        </div>
      </div>

      <div style={{ display: 'flex', gap: '6px', marginBottom: '18px', flexWrap: 'wrap' }}>
        {['all', 'pending', 'in_transit', 'delivered', 'cancelled'].map(f => (
          <button key={f} onClick={() => setFilter(f)} style={{
            background: filter === f ? 'rgba(249,115,22,0.15)' : 'var(--dash-card)',
            border: `1px solid ${filter === f ? 'rgba(249,115,22,0.4)' : 'var(--dash-border)'}`,
            borderRadius: '50px', padding: '6px 14px', cursor: 'pointer',
            color: filter === f ? '#F97316' : 'var(--dash-text-muted)',
            fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: '0.8rem',
          }}>
            {f === 'all' ? 'All' : STATUS_LABELS[f]} ({f === 'all' ? shipments.length : shipments.filter(s => s.status === f).length})
          </button>
        ))}
      </div>

      <div className="dash-card" style={{ overflow: 'hidden' }}>
        {/* Table header */}
        <div className="dash-border-b" style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr 1fr 0.8fr 0.8fr 0.6fr', gap: '8px', padding: '12px 20px' }}>
          <span className="dash-text-faint" style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Tracking</span>
          <span className="dash-text-faint" style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Route</span>
          <span className="dash-text-faint" style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Company</span>
          <span className="dash-text-faint" style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Price</span>
          <span className="dash-text-faint" style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Status</span>
          <span className="dash-text-faint" style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Action</span>
        </div>
        {loading ? (
          <div className="dash-text-faint" style={{ padding: '40px', textAlign: 'center' }}>Loading…</div>
        ) : filtered.length === 0 ? (
          <div className="dash-text-faint" style={{ padding: '40px', textAlign: 'center', fontFamily: 'Outfit, sans-serif' }}>No shipments found</div>
        ) : (
          filtered.map(s => (
            <div key={s.id} style={{
              display: 'grid', gridTemplateColumns: '1.5fr 1fr 1fr 0.8fr 0.8fr 0.6fr',
              gap: '8px', padding: '14px 20px', borderBottom: '1px solid var(--dash-border-soft)',
              alignItems: 'center', transition: 'background 0.15s',
            }}
              onClick={() => setSelected(s)}
              onMouseEnter={e => (e.currentTarget.style.background = 'var(--dash-row-hover)')}
              onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
            >
              <div>
                <div style={{ color: '#F97316', fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '0.82rem' }}>{s.tracking_code}</div>
                <div className="dash-text-faint" style={{ fontSize: '0.7rem', marginTop: '2px' }}>{s.created_at ? new Date(s.created_at).toLocaleDateString('fr-DZ') : ''}</div>
              </div>
              <div className="dash-text-muted" style={{ fontSize: '0.82rem' }}>
                {s.from_wilaya_name ?? '—'} → {s.to_wilaya_name ?? '—'}
              </div>
              <div className="dash-text" style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 500, fontSize: '0.85rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.client_name}</div>
              <div className="dash-text-muted" style={{ fontSize: '0.82rem' }}>{s.price ? `${s.price.toLocaleString('fr-DZ')}` : '—'} DZD</div>
              <div style={{ background: `${STATUS_COLORS[s.status]}20`, color: STATUS_COLORS[s.status], border: `1px solid ${STATUS_COLORS[s.status]}40`, borderRadius: '50px', padding: '3px 10px', fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '0.72rem', display: 'inline-block' }}>
                {STATUS_LABELS[s.status]}
              </div>
              <div style={{ display: 'flex', gap: '6px' }}>
                <a href={`/track?code=${s.tracking_code}`} style={{ color: '#F97316', fontSize: '0.75rem', textDecoration: 'none', fontFamily: 'Outfit, sans-serif', padding: '4px 8px', background: 'rgba(249,115,22,0.1)', borderRadius: '6px' }}>Track</a>
                {s.status !== 'cancelled' && s.status !== 'delivered' && (
                  <button onClick={() => cancelShipment(s.id!)} style={{ color: '#EF4444', fontSize: '0.75rem', background: 'rgba(239,68,68,0.1)', border: 'none', borderRadius: '6px', padding: '4px 8px', cursor: 'pointer', fontFamily: 'Outfit, sans-serif' }}>Cancel</button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {selected && (
        <div className="dash-card" style={{ marginTop: '22px', border: '1px solid rgba(249,115,22,0.2)', padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
            <div>
              <div className="dash-text-faint" style={{ fontSize: '0.8rem', fontFamily: 'Outfit, sans-serif' }}>Shipment details</div>
              <div className="dash-text" style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: '1.2rem' }}>{selected.tracking_code}</div>
            </div>
            <button onClick={() => setSelected(null)} className="dash-text-faint" style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.2rem' }}>✕</button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '20px' }}>
            <div style={{ display: 'grid', gap: '10px' }}>
              <div className="dash-text-faint" style={{ fontSize: '0.75rem' }}>Company</div>
              <div className="dash-text" style={{ fontWeight: 700 }}>{selected.client_name}</div>
              <div className="dash-text-faint" style={{ fontSize: '0.75rem', marginTop: '10px' }}>Route</div>
              <div className="dash-text" style={{ fontWeight: 700 }}>{selected.from_wilaya_name ?? '—'} → {selected.to_wilaya_name ?? '—'}</div>
            </div>
            <div style={{ display: 'grid', gap: '10px' }}>
              <div className="dash-text-faint" style={{ fontSize: '0.75rem' }}>Status</div>
              <div style={{ background: `${STATUS_COLORS[selected.status]}20`, color: STATUS_COLORS[selected.status], border: `1px solid ${STATUS_COLORS[selected.status]}40`, borderRadius: '50px', padding: '8px 12px', display: 'inline-block', fontFamily: 'Outfit, sans-serif', fontWeight: 700 }}>{STATUS_LABELS[selected.status]}</div>
              <div className="dash-text-faint" style={{ fontSize: '0.75rem', marginTop: '10px' }}>Payment</div>
              <div className="dash-text" style={{ fontWeight: 700 }}>{selected.payment_method ?? '—'}</div>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '22px' }}>
            <div className="dash-card-sm" style={{ padding: '16px' }}>
              <div className="dash-text-faint" style={{ fontSize: '0.75rem' }}>Weight</div>
              <div className="dash-text" style={{ fontWeight: 700 }}>{selected.weight_kg ?? '—'} kg</div>
            </div>
            <div className="dash-card-sm" style={{ padding: '16px' }}>
              <div className="dash-text-faint" style={{ fontSize: '0.75rem' }}>Price</div>
              <div className="dash-text" style={{ fontWeight: 700 }}>{selected.price ? `${selected.price.toLocaleString('fr-DZ')} DZD` : '—'}</div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button onClick={() => selected.id != null && cancelShipment(selected.id)} style={{ background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: '12px', padding: '12px 18px', color: '#EF4444', cursor: 'pointer', fontFamily: 'Outfit, sans-serif', fontWeight: 700 }}>Cancel Shipment</button>
            <a href={`/track?code=${selected.tracking_code}`} style={{ background: 'rgba(249,115,22,0.12)', border: '1px solid rgba(249,115,22,0.3)', borderRadius: '12px', padding: '12px 18px', color: '#F97316', textDecoration: 'none', fontFamily: 'Outfit, sans-serif', fontWeight: 700 }}>View Tracking</a>
          </div>
        </div>
      )}
    </div>
  );
}
