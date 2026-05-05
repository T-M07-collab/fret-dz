'use client';
import { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { store, type Shipment } from '@/lib/store';
import dynamic from 'next/dynamic';

const ShipmentMap = dynamic(() => import('@/components/Map/ShipmentMap'), { ssr: false });

const STATUS_COLORS: Record<string, string> = {
  pending: '#94A3B8', accepted: '#60A5FA', picked_up: '#FDBA74',
  in_transit: '#F97316', near_destination: '#A78BFA', delivered: '#22C55E', cancelled: '#EF4444',
};
const STATUS_LABELS: Record<string, string> = {
  pending: 'Pending', accepted: 'Accepted', picked_up: 'Picked Up',
  in_transit: 'In Transit', near_destination: 'Near Destination', delivered: 'Delivered', cancelled: 'Cancelled',
};
const STATUS_STEPS = ['pending', 'accepted', 'picked_up', 'in_transit', 'near_destination', 'delivered'];

function TrackContent() {
  const params = useSearchParams();
  const [code, setCode] = useState(params.get('code') ?? '');
  const [shipment, setShipment] = useState<Shipment | null>(null);
  const [searched, setSearched] = useState(!!params.get('code'));
  const [notFound, setNotFound] = useState(false);

  function doSearch(c?: string) {
    const q = (c ?? code).trim();
    if (!q) return;
    const s = store.getShipmentByTracking(q);
    setShipment(s ?? null);
    setNotFound(!s);
    setSearched(true);
  }

  useEffect(() => {
    const c = params.get('code');
    if (c) { setCode(c); doSearch(c); }
    // Poll for updates
    const timer = setInterval(() => {
      if (shipment) {
        const updated = store.getShipmentByTracking(shipment.tracking_code);
        if (updated) setShipment(updated);
      }
    }, 3000);
    return () => clearInterval(timer);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const stepIndex = shipment ? STATUS_STEPS.indexOf(shipment.status) : -1;

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg,#060E1A 0%,#0A1628 60%,#0F1F3D 100%)', padding: '40px 20px', fontFamily: 'Inter, sans-serif' }}>
      <div style={{ maxWidth: '720px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ marginBottom: '40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <Link href="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ width: '38px', height: '38px', background: 'linear-gradient(135deg,#F97316,#EA6B0A)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="white"><path d="M20 8h-3V4H3c-1.1 0-2 .9-2 2v11h2c0 1.66 1.34 3 3 3s3-1.34 3-3h6c0 1.66 1.34 3 3 3s3-1.34 3-3h2v-5l-3-4z"/></svg>
            </div>
            <span style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: '1.4rem', color: 'white' }}>
              Fret<span style={{ color: '#F97316' }}>-DZ</span>
            </span>
          </Link>
          <h1 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '1.1rem', color: 'rgba(255,255,255,0.7)' }}>📦 Track Shipment</h1>
        </div>

        {/* Search */}
        <div style={{ display: 'flex', gap: '10px', marginBottom: '36px' }}>
          <input
            value={code} onChange={e => setCode(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && doSearch()}
            placeholder="Enter tracking code (e.g. FDZ-2026-100001)"
            style={{ flex: 1, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '14px', padding: '14px 18px', color: 'white', fontSize: '0.95rem', outline: 'none', fontFamily: 'Inter, sans-serif' }}
            onFocus={e => (e.currentTarget.style.borderColor = '#F97316')}
            onBlur={e => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.15)')}
          />
          <button onClick={() => doSearch()} style={{ background: 'linear-gradient(135deg,#F97316,#EA6B0A)', border: 'none', borderRadius: '14px', padding: '14px 24px', color: 'white', fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '0.95rem', cursor: 'pointer', whiteSpace: 'nowrap', boxShadow: '0 4px 20px rgba(249,115,22,0.35)' }}>
            🔍 Track
          </button>
        </div>

        {/* Not found */}
        {searched && notFound && (
          <div style={{ textAlign: 'center', padding: '60px 0', color: 'rgba(255,255,255,0.4)', fontFamily: 'Outfit, sans-serif' }}>
            <div style={{ fontSize: '3rem', marginBottom: '16px' }}>🔍</div>
            <p style={{ fontSize: '1.1rem', marginBottom: '8px' }}>Shipment not found</p>
            <p style={{ fontSize: '0.88rem' }}>Check the tracking code and try again.</p>
          </div>
        )}

        {/* Shipment found */}
        {shipment && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* Status header */}
            <div style={{ background: `${STATUS_COLORS[shipment.status]}12`, border: `1px solid ${STATUS_COLORS[shipment.status]}35`, borderRadius: '20px', padding: '24px 28px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px' }}>
                <div>
                  <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.78rem', fontFamily: 'Outfit, sans-serif', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '6px' }}>Tracking Code</div>
                  <div style={{ color: '#F97316', fontFamily: 'Outfit, sans-serif', fontWeight: 900, fontSize: '1.4rem', letterSpacing: '1px' }}>{shipment.tracking_code}</div>
                </div>
                <div style={{ background: `${STATUS_COLORS[shipment.status]}25`, color: STATUS_COLORS[shipment.status], border: `1px solid ${STATUS_COLORS[shipment.status]}50`, borderRadius: '50px', padding: '8px 20px', fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '0.9rem' }}>
                  {STATUS_LABELS[shipment.status]}
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '14px', marginTop: '20px' }}>
                {[
                  { label: 'From', value: shipment.from_wilaya_name ?? '—' },
                  { label: 'To', value: shipment.to_wilaya_name ?? '—' },
                  { label: 'Packages', value: `${shipment.quantity ?? 1} unit(s)` },
                  { label: 'Weight', value: shipment.weight_kg ? `${shipment.weight_kg} kg` : '—' },
                  ...(shipment.estimated_delivery ? [{ label: 'ETA', value: new Date(shipment.estimated_delivery).toLocaleDateString('fr-DZ') }] : []),
                  ...(shipment.driver_name ? [{ label: 'Driver', value: shipment.driver_name }] : []),
                  ...(shipment.delivered_at ? [{ label: 'Delivered At', value: new Date(shipment.delivered_at).toLocaleString('fr-DZ') }] : []),
                ].map(d => (
                  <div key={d.label} style={{ background: 'rgba(255,255,255,0.05)', borderRadius: '12px', padding: '12px 14px' }}>
                    <div style={{ color: 'rgba(255,255,255,0.35)', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.5px', fontFamily: 'Outfit, sans-serif', marginBottom: '4px' }}>{d.label}</div>
                    <div style={{ color: 'white', fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: '0.88rem' }}>{d.value}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Progress bar */}
            {shipment.status !== 'cancelled' && (
              <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '18px', padding: '24px 28px' }}>
                <h3 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '1rem', color: 'white', marginBottom: '20px' }}>🚦 Shipment Progress</h3>
                <div style={{ position: 'relative' }}>
                  {/* Track line */}
                  <div style={{ position: 'absolute', top: '16px', left: '16px', right: '16px', height: '3px', background: 'rgba(255,255,255,0.08)', borderRadius: '2px' }} />
                  <div style={{ position: 'absolute', top: '16px', left: '16px', height: '3px', background: '#F97316', borderRadius: '2px', transition: 'width 0.5s ease', width: stepIndex >= 0 ? `${(stepIndex / (STATUS_STEPS.length - 1)) * (100 - 100 / STATUS_STEPS.length)}%` : '0%' }} />

                  <div style={{ display: 'flex', justifyContent: 'space-between', position: 'relative' }}>
                    {STATUS_STEPS.map((s, i) => {
                      const done = i <= stepIndex;
                      const active = i === stepIndex;
                      return (
                        <div key={s} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1 }}>
                          <div style={{ width: '32px', height: '32px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.85rem', fontWeight: 700, zIndex: 1, background: done ? (active ? STATUS_COLORS[s] : '#22C55E') : 'rgba(255,255,255,0.1)', border: `2px solid ${done ? (active ? STATUS_COLORS[s] : '#22C55E') : 'rgba(255,255,255,0.15)'}`, transition: 'all 0.3s', boxShadow: active ? `0 0 14px ${STATUS_COLORS[s]}60` : 'none', color: done ? 'white' : 'rgba(255,255,255,0.3)' }}>
                            {done && !active ? '✓' : i + 1}
                          </div>
                          <div style={{ fontSize: '0.65rem', fontFamily: 'Outfit, sans-serif', color: done ? (active ? STATUS_COLORS[s] : '#22C55E') : 'rgba(255,255,255,0.3)', marginTop: '6px', textAlign: 'center', maxWidth: '70px', lineHeight: 1.3, fontWeight: active ? 700 : 500 }}>
                            {STATUS_LABELS[s]}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* Timeline - Static demo progression */}
            {shipment && ['FDZ-2026-100001', 'FDZ-2026-100002', 'FDZ-2026-100003', 'FDZ-2026-DEMO04', 'FDZ-2026-DEMO05', 'FDZ-2026-DEMO06'].includes(shipment.tracking_code) && (
              <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '18px', padding: '24px 28px' }}>
                <h3 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '1rem', color: 'white', marginBottom: '20px' }}>📅 Shipment Timeline</h3>
                <div style={{ position: 'relative' }}>
                  {/* Timeline line */}
                  <div style={{ position: 'absolute', left: '20px', top: '0', bottom: '0', width: '2px', background: 'rgba(249,115,22,0.3)' }} />

                  {(() => {
                    // Static timeline data for demo shipments
                    const timelines: Record<string, Array<{status: string, timestamp: string, description: string}>> = {
                      'FDZ-2026-100001': [
                        { status: 'pending', timestamp: '2026-05-01 09:30', description: 'Shipment created and awaiting driver assignment' },
                        { status: 'accepted', timestamp: '2026-05-01 10:15', description: 'Driver Youcef Benali accepted the shipment' },
                        { status: 'picked_up', timestamp: '2026-05-01 14:20', description: 'Package picked up from Alger warehouse' },
                        { status: 'in_transit', timestamp: '2026-05-01 15:45', description: 'En route to Oran destination' },
                        { status: 'near_destination', timestamp: '2026-05-02 08:30', description: 'Approaching Oran delivery zone' },
                        { status: 'delivered', timestamp: '2026-05-02 09:15', description: 'Successfully delivered with QR confirmation' },
                      ],
                      'FDZ-2026-100002': [
                        { status: 'pending', timestamp: '2026-05-03 11:00', description: 'Shipment created and awaiting driver assignment' },
                        { status: 'accepted', timestamp: '2026-05-03 11:45', description: 'Driver Youcef Benali accepted the shipment' },
                        { status: 'picked_up', timestamp: '2026-05-03 16:30', description: 'Package picked up from Alger warehouse' },
                        { status: 'in_transit', timestamp: '2026-05-03 17:15', description: 'En route to Constantine destination' },
                      ],
                      'FDZ-2026-100003': [
                        { status: 'pending', timestamp: '2026-05-05 08:00', description: 'Shipment created and awaiting driver assignment' },
                      ],
                      'FDZ-2026-DEMO04': [
                        { status: 'pending', timestamp: '2026-05-04 10:00', description: 'Shipment created and awaiting driver assignment' },
                        { status: 'accepted', timestamp: '2026-05-04 10:30', description: 'Driver Youcef Benali accepted the shipment' },
                        { status: 'picked_up', timestamp: '2026-05-04 15:45', description: 'Package picked up from Alger warehouse' },
                      ],
                      'FDZ-2026-DEMO05': [
                        { status: 'pending', timestamp: '2026-05-02 14:00', description: 'Shipment created and awaiting driver assignment' },
                        { status: 'accepted', timestamp: '2026-05-02 14:30', description: 'Driver Youcef Benali accepted the shipment' },
                        { status: 'picked_up', timestamp: '2026-05-02 18:15', description: 'Package picked up from Alger warehouse' },
                        { status: 'in_transit', timestamp: '2026-05-02 19:00', description: 'En route to Annaba destination' },
                      ],
                      'FDZ-2026-DEMO06': [
                        { status: 'pending', timestamp: '2026-05-01 12:00', description: 'Shipment created and awaiting driver assignment' },
                        { status: 'accepted', timestamp: '2026-05-01 12:45', description: 'Driver Youcef Benali accepted the shipment' },
                        { status: 'picked_up', timestamp: '2026-05-01 16:30', description: 'Package picked up from Alger warehouse' },
                        { status: 'in_transit', timestamp: '2026-05-01 17:15', description: 'En route to Oran destination' },
                        { status: 'near_destination', timestamp: '2026-05-02 10:45', description: 'Approaching Oran delivery zone' },
                      ],
                    };

                    const timeline = timelines[shipment.tracking_code] || [];
                    return timeline.map((event, i) => {
                      const isLast = i === timeline.length - 1;
                      const isCompleted = STATUS_STEPS.indexOf(event.status) <= stepIndex;
                      return (
                        <div key={i} style={{ display: 'flex', alignItems: 'flex-start', marginBottom: isLast ? 0 : '24px', position: 'relative' }}>
                          <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: isCompleted ? STATUS_COLORS[event.status] : 'rgba(255,255,255,0.1)', border: `2px solid ${isCompleted ? STATUS_COLORS[event.status] : 'rgba(255,255,255,0.15)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', marginRight: '16px', flexShrink: 0, zIndex: 1 }}>
                            {isCompleted ? '✓' : i + 1}
                          </div>
                          <div style={{ flex: 1 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '4px' }}>
                              <div style={{ color: isCompleted ? STATUS_COLORS[event.status] : 'rgba(255,255,255,0.5)', fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '0.9rem' }}>
                                {STATUS_LABELS[event.status]}
                              </div>
                              <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.8rem', fontFamily: 'Inter, sans-serif' }}>
                                {event.timestamp}
                              </div>
                            </div>
                            <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.85rem', lineHeight: 1.4 }}>
                              {event.description}
                            </div>
                          </div>
                        </div>
                      );
                    });
                  })()}
                </div>
              </div>
            )}

            {/* Map */}
            {(shipment.pickup_lat && shipment.delivery_lat) && (
              <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '18px', padding: '20px', overflow: 'hidden' }}>
                <h3 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '1rem', color: 'white', marginBottom: '14px' }}>🗺️ Route Map</h3>
                <div style={{ height: '320px', borderRadius: '12px', overflow: 'hidden' }}>
                  <ShipmentMap
                    pickupLat={shipment.pickup_lat} pickupLng={shipment.pickup_lng!}
                    deliveryLat={shipment.delivery_lat} deliveryLng={shipment.delivery_lng!}
                    pickupWilayaId={shipment.from_wilaya}
                    deliveryWilayaId={shipment.to_wilaya}
                    pickupWilayaName={shipment.from_wilaya_name}
                    deliveryWilayaName={shipment.to_wilaya_name}
                    mode="view"
                  />
                </div>
              </div>
            )}

            {/* Delivery proof */}
            {shipment.status === 'delivered' && (shipment.proof_photo || shipment.signature || shipment.qr_confirmed) && (
              <div style={{ background: 'rgba(34,197,94,0.05)', border: '1px solid rgba(34,197,94,0.2)', borderRadius: '18px', padding: '24px 28px' }}>
                <h3 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '1rem', color: '#22C55E', marginBottom: '16px' }}>✅ Delivery Proof</h3>
                <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: shipment.proof_photo ? '16px' : 0 }}>
                  {shipment.qr_confirmed && <span style={{ background: 'rgba(34,197,94,0.15)', border: '1px solid rgba(34,197,94,0.3)', borderRadius: '50px', padding: '6px 14px', color: '#22C55E', fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: '0.82rem' }}>📱 QR Confirmed</span>}
                  {shipment.proof_photo  && <span style={{ background: 'rgba(34,197,94,0.15)', border: '1px solid rgba(34,197,94,0.3)', borderRadius: '50px', padding: '6px 14px', color: '#22C55E', fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: '0.82rem' }}>📸 Photo Proof</span>}
                  {shipment.signature    && <span style={{ background: 'rgba(34,197,94,0.15)', border: '1px solid rgba(34,197,94,0.3)', borderRadius: '50px', padding: '6px 14px', color: '#22C55E', fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: '0.82rem' }}>✍️ Signed</span>}
                </div>
                {shipment.proof_photo && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={shipment.proof_photo} alt="Proof" style={{ width: '100%', maxHeight: '220px', objectFit: 'cover', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.08)', marginTop: '12px' }} />
                )}
              </div>
            )}
          </div>
        )}

        {/* Default state */}
        {!searched && (
          <div style={{ textAlign: 'center', padding: '60px 0', color: 'rgba(255,255,255,0.3)', fontFamily: 'Outfit, sans-serif' }}>
            <div style={{ fontSize: '4rem', marginBottom: '16px' }}>📦</div>
            <p style={{ fontSize: '1.1rem', marginBottom: '8px', color: 'rgba(255,255,255,0.5)' }}>Track your shipment in real time</p>
            <p style={{ fontSize: '0.88rem' }}>Enter a tracking code above to get started</p>
            <div style={{ marginTop: '24px', background: 'rgba(249,115,22,0.08)', border: '1px solid rgba(249,115,22,0.2)', borderRadius: '14px', padding: '14px 20px', display: 'inline-block' }}>
              <div style={{ color: '#F97316', fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: '0.82rem', marginBottom: '8px' }}>Try a demo tracking code:</div>
              {['FDZ-2026-100001', 'FDZ-2026-100002', 'FDZ-2026-100003', 'FDZ-2026-DEMO04', 'FDZ-2026-DEMO05', 'FDZ-2026-DEMO06'].map(c => (
                <button key={c} onClick={() => { setCode(c); doSearch(c); }}
                  style={{ display: 'block', width: '100%', marginBottom: '6px', background: 'rgba(249,115,22,0.15)', border: '1px solid rgba(249,115,22,0.3)', borderRadius: '8px', padding: '7px 14px', color: '#F97316', fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer' }}>
                  {c}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function TrackPage() {
  return (
    <Suspense fallback={
      <div style={{ minHeight: '100vh', background: '#060E1A', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ color: 'rgba(255,255,255,0.4)', fontFamily: 'Outfit, sans-serif' }}>Loading…</div>
      </div>
    }>
      <TrackContent />
    </Suspense>
  );
}
