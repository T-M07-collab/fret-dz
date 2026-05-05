'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { auth } from '@/lib/auth';
import { getShipmentsByCompany } from '@/lib/db';
import { calculateDeliveryTime, store, type Shipment } from '@/lib/store';
import { supabase } from '@/lib/supabase';

const STATUS_COLORS: Record<string, string> = {
  pending: '#64748B', accepted: '#3B82F6', picked_up: '#F59E0B',
  in_transit: '#F97316', near_destination: '#8B5CF6', delivered: '#10B981', cancelled: '#EF4444',
};
const STATUS_LABELS: Record<string, string> = {
  pending: 'Pending', accepted: 'Accepted', picked_up: 'Picked Up',
  in_transit: 'In Transit', near_destination: 'Near Destination', delivered: 'Delivered', cancelled: 'Cancelled',
};

function downloadReceipt(s: Shipment) {
  const dt = s.from_wilaya && s.to_wilaya
    ? calculateDeliveryTime(s.from_wilaya, s.to_wilaya, s.distance_km)
    : { icon: '📦', label: '2–5 Business Days' };
  const win = window.open('', '_blank');
  if (!win) return;
  win.document.write(`<!DOCTYPE html><html><head><meta charset='utf-8'><title>Receipt ${s.tracking_code}</title><style>
    body{font-family:Arial,sans-serif;max-width:600px;margin:40px auto;color:#0A1628;}
    .header{text-align:center;border-bottom:3px solid #F97316;padding-bottom:20px;margin-bottom:28px;}
    .logo{font-size:1.6rem;font-weight:900;color:#0A1628;} .logo span{color:#F97316;}
    h2{font-size:1rem;color:#475569;font-weight:400;margin-top:6px;}
    .code{font-size:1.3rem;font-weight:700;color:#F97316;letter-spacing:2px;margin:10px 0;}
    table{width:100%;border-collapse:collapse;margin-top:16px;}
    tr{border-bottom:1px solid #E2E8F0;} td{padding:10px 4px;font-size:0.9rem;}
    td:first-child{color:#64748B;} td:last-child{font-weight:600;text-align:right;}
    .total-row td{font-size:1.1rem;color:#F97316;font-weight:800;border-top:2px solid #F97316;}
    .footer{margin-top:32px;text-align:center;color:#94A3B8;font-size:0.78rem;}
    @media print{button{display:none}}
  </style></head><body>
    <div class='header'>
      <div class='logo'>Fret<span>-DZ</span></div>
      <h2>Shipment Receipt / Facture d'Expédition</h2>
      <div class='code'>${s.tracking_code}</div>
    </div>
    <table>
      <tr><td>From / De</td><td>${s.from_wilaya_name ?? '—'}</td></tr>
      <tr><td>To / À</td><td>${s.to_wilaya_name ?? '—'}</td></tr>
      <tr><td>Client</td><td>${s.client_name ?? '—'}</td></tr>
      ${s.driver_name ? `<tr><td>Driver / Chauffeur</td><td>${s.driver_name}</td></tr>` : ''}
      <tr><td>Packages / Colis</td><td>${s.quantity ?? 1} unit(s)</td></tr>
      <tr><td>Weight / Poids</td><td>${s.weight_kg ?? '—'} kg</td></tr>
      ${s.distance_km ? `<tr><td>Distance</td><td>${s.distance_km} km</td></tr>` : ''}
      <tr><td>Est. Delivery</td><td>${dt.icon} ${dt.label}</td></tr>
      <tr><td>Payment</td><td>${(s.payment_method ?? '').toUpperCase()}</td></tr>
      <tr><td>Status</td><td>${STATUS_LABELS[s.status] ?? s.status}</td></tr>
      <tr><td>Created</td><td>${s.created_at ? new Date(s.created_at).toLocaleDateString('fr-DZ') : '—'}</td></tr>
      ${s.delivered_at ? `<tr><td>Delivered</td><td>${new Date(s.delivered_at).toLocaleDateString('fr-DZ')}</td></tr>` : ''}
      ${s.price ? `<tr><td>Amount</td><td>${s.price.toLocaleString('fr-DZ')} DZD</td></tr>` : ''}
      ${s.commission ? `<tr><td>Platform Fee (10%)</td><td>${s.commission.toLocaleString('fr-DZ')} DZD</td></tr>` : ''}
      ${s.price ? `<tr class='total-row'><td>Total</td><td>${s.price.toLocaleString('fr-DZ')} DZD</td></tr>` : ''}
    </table>
    <div class='footer'>Issued by FRET-DZ Platform · ${new Date().toLocaleDateString('fr-DZ')} · contact@fret-dz.com</div>
    <br/><button onclick='window.print()' style='margin:16px auto;display:block;padding:10px 28px;background:#F97316;color:white;border:none;border-radius:8px;font-size:1rem;cursor:pointer;'>🖨️ Print / Save PDF</button>
  </body></html>`);
  win.document.close();
}

export default function CompanyShipmentsPage() {
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');

 useEffect(() => {
  let channel: ReturnType<typeof supabase.channel> | null = null;

  const init = async () => {
    const { data: { user: authUser } } = await supabase.auth.getUser();
    if (!authUser) return;
    
    // Check if this is a demo user
    if (authUser.email === 'company@demo.dz') {
      // Return demo shipments for company
      const data = store.getAllShipments().filter(s => s.company_id === authUser.id);
      setShipments(data);
      return;
    }
    
    const user = await auth.getCurrentUser();
    if (!user) return;
    getShipmentsByCompany(user.id).then((data) => setShipments(data as any));

    channel = supabase
      .channel(`co-ship:${user.id}`)
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'shipments',
        filter: `company_id=eq.${user.id}`
      }, () => getShipmentsByCompany(user.id).then((data) => setShipments(data as any)))
      .subscribe();
  };

  init();

  return () => {
    if (channel) supabase.removeChannel(channel);
  };
}, []);
      

  const filtered = shipments.filter(s => {
    const matchStatus = filter === 'all' || s.status === filter;
    const matchSearch = !search || s.tracking_code.toLowerCase().includes(search.toLowerCase()) ||
      (s.from_wilaya_name ?? '').toLowerCase().includes(search.toLowerCase()) ||
      (s.to_wilaya_name ?? '').toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  function formatDate(value?: string) {
    if (!value) return '';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '';
    return date.toISOString().split('T')[0];
  }

  function exportCSV() {
    const headers = ['Tracking Code', 'Status', 'From', 'To', 'Qty', 'Weight (kg)', 'Price (DZD)', 'Driver', 'Created At', 'Delivered At'];
    const rows = filtered.map(s => [
      s.tracking_code, STATUS_LABELS[s.status] ?? s.status,
      s.from_wilaya_name ?? '', s.to_wilaya_name ?? '',
      s.quantity ?? '', s.weight_kg ?? '', s.price ?? '',
      s.driver_name ?? '', formatDate(s.created_at),
      formatDate(s.delivered_at),
    ]);
    const csv = [headers, ...rows].map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'shipments.csv'; a.click();
  }

  const tabs = ['all', 'pending', 'accepted', 'in_transit', 'delivered', 'cancelled'];

  return (
    <div>
      <div style={{ marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 className="dash-text" style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: '1.8rem', marginBottom: '6px' }}>My Shipments</h1>
          <p className="dash-text-sub" style={{ fontSize: '0.88rem' }}>{shipments.length} total shipments</p>
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button onClick={exportCSV} style={{ background: 'rgba(96,165,250,0.12)', border: '1px solid rgba(96,165,250,0.3)', borderRadius: '50px', padding: '10px 20px', color: '#60A5FA', fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: '0.88rem', cursor: 'pointer' }}>
            ⬇️ Export CSV
          </button>
          <Link href="/dashboard/company/new-shipment" className="btn-primary" style={{ padding: '10px 20px', fontSize: '0.88rem' }}>
            📦 New Shipment
          </Link>
        </div>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '20px', flexWrap: 'wrap' }}>
        {tabs.map(t => (
          <button key={t} onClick={() => setFilter(t)} style={{
            padding: '7px 16px', borderRadius: '50px', border: `1px solid ${filter === t ? '#F97316' : 'var(--dash-border)'}`,
            background: filter === t ? 'rgba(249,115,22,0.15)' : 'transparent',
            color: filter === t ? '#F97316' : 'var(--dash-text-muted)',
            fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: '0.8rem', cursor: 'pointer', textTransform: 'capitalize',
          }}>
            {t === 'all' ? 'All' : STATUS_LABELS[t]}
          </button>
        ))}
      </div>

      {/* Search */}
      <div style={{ marginBottom: '20px' }}>
        <input
          value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search by tracking code or wilaya…"
          className="dash-input"
          style={{ width: '100%', padding: '12px 16px', fontSize: '0.9rem', borderRadius: '12px', boxSizing: 'border-box' }}
        />
      </div>

      {/* Table */}
      <div className="dash-card" style={{ overflow: 'hidden' }}>
        {filtered.length === 0 ? (
          <div style={{ padding: '48px', textAlign: 'center' }}>
            <div style={{ fontSize: '2.5rem', marginBottom: '12px' }}>📭</div>
            <p className="dash-text-muted" style={{ fontFamily: 'Outfit, sans-serif' }}>No shipments found.</p>
          </div>
        ) : (
          filtered.map(s => {
            const dt = s.from_wilaya && s.to_wilaya
              ? calculateDeliveryTime(s.from_wilaya, s.to_wilaya, s.distance_km)
              : null;
            return (
              <div key={s.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 24px', borderBottom: '1px solid var(--dash-border-soft)', transition: 'background 0.2s', flexWrap: 'wrap', gap: '10px' }}
                onMouseEnter={e => (e.currentTarget.style.background = 'var(--dash-row-hover)')}
                onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px', minWidth: '220px' }}>
                  <div style={{ width: '42px', height: '42px', background: `${STATUS_COLORS[s.status]}15`, borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.3rem', flexShrink: 0 }}>
                    {s.status === 'delivered' ? '✅' : s.status === 'cancelled' ? '❌' : '📦'}
                  </div>
                  <div>
                    <div className="dash-text" style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '0.92rem' }}>{s.tracking_code}</div>
                    <div className="dash-text-faint" style={{ fontSize: '0.78rem', marginTop: '2px' }}>
                      {s.from_wilaya_name ?? '—'} → {s.to_wilaya_name ?? '—'}
                      {dt && <span style={{ color: 'var(--dash-text-muted)', marginLeft: '6px' }}>{dt.icon} {dt.days}d</span>}
                    </div>
                    {s.driver_name && <div className="dash-text-faint" style={{ fontSize: '0.74rem', marginTop: '1px' }}>Driver: {s.driver_name}</div>}
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                  {s.quantity && <span className="dash-text-faint" style={{ fontSize: '0.78rem' }}>📦 {s.quantity} pkg</span>}
                  {s.weight_kg && <span className="dash-text-faint" style={{ fontSize: '0.78rem' }}>⚖ {s.weight_kg}kg</span>}
                  <span className="dash-text-muted" style={{ fontSize: '0.85rem' }}>{s.price ? `${s.price.toLocaleString('fr-DZ')} DZD` : '—'}</span>
                  <div style={{ background: `${STATUS_COLORS[s.status]}20`, color: STATUS_COLORS[s.status], border: `1px solid ${STATUS_COLORS[s.status]}40`, borderRadius: '50px', padding: '4px 12px', fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: '0.75rem' }}>
                    {STATUS_LABELS[s.status]}
                  </div>
                  <Link href={`/track?code=${s.tracking_code}`} style={{ color: 'var(--dash-text-muted)', fontSize: '0.82rem', textDecoration: 'none', fontFamily: 'Outfit, sans-serif' }}>Track →</Link>
                  <button onClick={() => downloadReceipt(s)} title="Download Receipt / Facture"
                    style={{ background: 'var(--dash-card-hover)', border: '1px solid var(--dash-border)', borderRadius: '8px', padding: '5px 10px', color: 'var(--dash-text-muted)', cursor: 'pointer', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    🧾
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
