'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { store, type Shipment } from '@/lib/store';
import dynamic from 'next/dynamic';

const ShipmentMap = dynamic(() => import('@/components/Map/ShipmentMap'), { ssr: false });
const QRDisplay   = dynamic(() => import('@/components/QRDisplay'),       { ssr: false });

const STATUS_CONFIG: Record<string, { label: string; color: string; icon: string; step: number }> = {
  pending:          { label: 'Order Placed',     color: '#94A3B8', icon: '📋', step: 1 },
  accepted:         { label: 'Accepted',         color: '#60A5FA', icon: '🤝', step: 2 },
  picked_up:        { label: 'Picked Up',        color: '#FDBA74', icon: '📦', step: 3 },
  in_transit:       { label: 'In Transit',       color: '#F97316', icon: '🚚', step: 4 },
  near_destination: { label: 'Near Destination', color: '#A78BFA', icon: '📍', step: 5 },
  delivered:        { label: 'Delivered',        color: '#22C55E', icon: '✅', step: 6 },
  cancelled:        { label: 'Cancelled',        color: '#EF4444', icon: '❌', step: 0 },
};

const STEPS = ['pending', 'accepted', 'picked_up', 'in_transit', 'near_destination', 'delivered'];

export default function ShipmentDetailPage() {
  const params   = useParams();
  const router   = useRouter();
  const shipmentId = params.id as string;

  const [shipment, setShipment] = useState<Shipment | null>(null);
  const [loading, setLoading]   = useState(true);
  const [activeTab, setActiveTab] = useState<'tracking' | 'proof'>('tracking');

  useEffect(() => {
    function load() {
      const s = store.getShipmentById(shipmentId);
      setShipment(s ?? null);
      setLoading(false);
    }
    load();
    const timer = setInterval(load, 3000);
    window.addEventListener('fdz_store_update', load);
    return () => { clearInterval(timer); window.removeEventListener('fdz_store_update', load); };
  }, [shipmentId]);

  if (loading) return (
    <div className="dash-text-faint" style={{ textAlign: 'center', padding: '80px', fontFamily: 'Outfit, sans-serif' }}>
      <div style={{ width: '40px', height: '40px', border: '3px solid rgba(249,115,22,0.3)', borderTopColor: '#F97316', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto 16px' }} />
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
      Loading shipment…
    </div>
  );

  if (!shipment) return (
    <div style={{ textAlign: 'center', padding: '80px' }}>
      <div style={{ fontSize: '3rem', marginBottom: '16px' }}>❌</div>
      <p className="dash-text-muted" style={{ fontFamily: 'Outfit, sans-serif' }}>Shipment not found.</p>
      <button onClick={() => router.back()} className="dash-tag"
        style={{ marginTop: '16px', borderRadius: '50px', padding: '10px 22px', color: 'var(--dash-text)', cursor: 'pointer', fontFamily: 'Outfit, sans-serif', fontWeight: 600 }}>
        ← Back
      </button>
    </div>
  );

  const cfg = STATUS_CONFIG[shipment.status] ?? STATUS_CONFIG['pending'];
  const hasMap  = shipment.pickup_lat && shipment.pickup_lng && shipment.delivery_lat && shipment.delivery_lng;
  const hasProof = shipment.proof_photo || shipment.signature || shipment.qr_confirmed;
  const hasDriver = !!shipment.driver_name;

  const etaDisplay = (() => {
    if (shipment.status === 'delivered') return 'Delivered ✅';
    if (shipment.status === 'cancelled') return 'Cancelled ❌';
    if (shipment.estimated_delivery) {
      const eta  = new Date(shipment.estimated_delivery);
      const days = Math.ceil((eta.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
      if (days <= 0) return 'Expected today';
      return `~${days} day${days > 1 ? 's' : ''} remaining`;
    }
    return 'Calculating…';
  })();

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: '24px' }}>
        <button onClick={() => router.push('/dashboard/company/shipments')} className="dash-text-faint"
          style={{ background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'Outfit, sans-serif', fontSize: '0.88rem', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
          ← Back to Shipments
        </button>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <h1 className="dash-text" style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 900, fontSize: '1.8rem', marginBottom: '4px' }}>
              {shipment.tracking_code}
            </h1>
            <div className="dash-text-muted" style={{ fontSize: '0.9rem' }}>
              {shipment.from_wilaya_name ?? '—'} → {shipment.to_wilaya_name ?? '—'}
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <div style={{ background: `${cfg.color}20`, border: `1px solid ${cfg.color}50`, borderRadius: '50px', padding: '8px 20px', color: cfg.color, fontFamily: 'Outfit, sans-serif', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.95rem' }}>
              <span>{cfg.icon}</span> {cfg.label}
            </div>
            <Link href={`/track?code=${shipment.tracking_code}`} target="_blank" style={{ background: 'rgba(249,115,22,0.1)', border: '1px solid rgba(249,115,22,0.3)', borderRadius: '50px', padding: '8px 16px', color: '#F97316', textDecoration: 'none', fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: '0.85rem' }}>
              🔗 Public Track
            </Link>
          </div>
        </div>
      </div>

      {/* Delivered success banner */}
      {shipment.status === 'delivered' && (
        <div style={{ background: 'linear-gradient(135deg, rgba(34,197,94,0.15), rgba(34,197,94,0.05))', border: '1px solid rgba(34,197,94,0.35)', borderRadius: '16px', padding: '18px 24px', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <span style={{ fontSize: '2rem' }}>🎉</span>
          <div>
            <div style={{ color: '#22C55E', fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: '1.1rem' }}>Your shipment has been delivered successfully!</div>
            {shipment.delivered_at && (
              <div className="dash-text-muted" style={{ fontSize: '0.85rem', marginTop: '4px' }}>
                Delivered on {new Date(shipment.delivered_at).toLocaleString('fr-DZ')}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Stats row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '14px', marginBottom: '24px' }}>
        {[
          { label: 'ETA',     value: etaDisplay, icon: '⏱️', color: '#60A5FA' },
          { label: 'Price',   value: shipment.price ? `${shipment.price.toLocaleString('fr-DZ')} DZD` : '—', icon: '💰', color: '#22C55E' },
          { label: 'Weight',  value: shipment.weight_kg ? `${shipment.weight_kg} kg` : '—', icon: '⚖️', color: '#F97316' },
          { label: 'Driver',  value: shipment.driver_name ?? 'Unassigned', icon: '🚚', color: '#A78BFA' },
        ].map(s => (
          <div key={s.label} className="dash-card" style={{ padding: '16px 18px' }}>
            <div style={{ fontSize: '1.4rem', marginBottom: '8px' }}>{s.icon}</div>
            <div style={{ color: s.color, fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: '1rem', marginBottom: '2px' }}>{s.value}</div>
            <div className="dash-text-faint" style={{ fontSize: '0.75rem' }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Tab buttons */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
        {[
          { key: 'tracking', label: '📍 Live Tracking' },
          ...(hasProof ? [{ key: 'proof', label: '📸 Delivery Proof' }] : []),
        ].map(tab => (
          <button key={tab.key} onClick={() => setActiveTab(tab.key as 'tracking' | 'proof')} style={{
            padding: '9px 20px', borderRadius: '50px', fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '0.88rem', cursor: 'pointer',
            border: `1px solid ${activeTab === tab.key ? 'rgba(249,115,22,0.5)' : 'var(--dash-border)'}`,
            background: activeTab === tab.key ? 'rgba(249,115,22,0.15)' : 'transparent',
            color: activeTab === tab.key ? '#F97316' : 'var(--dash-text-muted)',
          }}>
            {tab.label}
          </button>
        ))}
      </div>

      {/* TRACKING TAB */}
      {activeTab === 'tracking' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Status Timeline */}
          <div className="dash-card" style={{ padding: '22px' }}>
            <h2 className="dash-text" style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '1rem', marginBottom: '20px' }}>📊 Shipment Progress</h2>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '12px' }}>
              {STEPS.map((s, i) => {
                const c        = STATUS_CONFIG[s];
                const isActive = c.step <= cfg.step;
                const isCurrent = s === shipment.status;
                return (
                  <div key={s} style={{ display: 'flex', alignItems: 'center', flex: i < STEPS.length - 1 ? 1 : 'none' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
                      <div style={{
                        width: '40px', height: '40px', borderRadius: '50%',
                        background: isActive ? c.color : 'var(--dash-input-bg)',
                        border: `2px solid ${isActive ? c.color : 'var(--dash-border)'}`,
                        display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem',
                        boxShadow: isCurrent ? `0 0 18px ${c.color}60` : 'none',
                        transition: 'all 0.3s',
                      }}>
                        {isActive ? c.icon : '○'}
                      </div>
                      <span style={{ color: isActive ? cfg.color : 'var(--dash-text-faint)', fontSize: '0.68rem', fontFamily: 'Outfit, sans-serif', fontWeight: 600, whiteSpace: 'nowrap' }}>{c.label}</span>
                    </div>
                    {i < STEPS.length - 1 && (
                      <div style={{ flex: 1, height: '3px', background: isActive && STEPS[i + 1] && STATUS_CONFIG[STEPS[i + 1]].step <= cfg.step ? c.color : 'var(--dash-border)', margin: '0 6px', marginBottom: '20px', transition: 'background 0.4s', borderRadius: '2px' }} />
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Map */}
          {hasMap && (
            <div className="dash-card" style={{ padding: '22px' }}>
              <h2 className="dash-text" style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '1rem', marginBottom: '14px' }}>🗺️ Route Map</h2>
              <div style={{ height: '320px', borderRadius: '12px', overflow: 'hidden' }}>
                <ShipmentMap
                  pickupLat={shipment.pickup_lat!} pickupLng={shipment.pickup_lng!}
                  deliveryLat={shipment.delivery_lat!} deliveryLng={shipment.delivery_lng!}
                  mode="view"
                />
              </div>
            </div>
          )}

          {/* Driver info + QR */}
          <div style={{ display: 'grid', gridTemplateColumns: hasDriver ? '1fr 1fr' : '1fr', gap: '20px' }}>
            {hasDriver && (
              <div className="dash-card" style={{ padding: '22px' }}>
                <h2 className="dash-text" style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '1rem', marginBottom: '14px' }}>🚚 Your Driver</h2>
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                  <div style={{ width: '50px', height: '50px', background: 'linear-gradient(135deg,#F97316,#EA6B0A)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Outfit, sans-serif', fontWeight: 900, color: 'white', fontSize: '1.2rem', flexShrink: 0 }}>
                    {shipment.driver_name?.[0]?.toUpperCase()}
                  </div>
                  <div>
                    <div className="dash-text" style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '1rem' }}>{shipment.driver_name}</div>
                    <div className="dash-text-faint" style={{ fontSize: '0.82rem', marginTop: '2px' }}>🚛 Driver</div>
                  </div>
                </div>
              </div>
            )}
            <div className="dash-card" style={{ padding: '22px' }}>
              <h2 className="dash-text" style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '1rem', marginBottom: '14px' }}>📱 Shipment QR Code</h2>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                <QRDisplay trackingCode={shipment.tracking_code} size={140} />
                <div className="dash-text-faint" style={{ fontSize: '0.75rem', fontFamily: 'Outfit, sans-serif' }}>Scan to share tracking link</div>
              </div>
            </div>
          </div>

          {/* Details */}
          <div className="dash-card" style={{ padding: '22px' }}>
            <h2 className="dash-text" style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '1rem', marginBottom: '16px' }}>📋 Shipment Details</h2>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              {[
                { label: 'Description',  value: shipment.description },
                { label: 'Packages',     value: `${shipment.quantity ?? 1} unit${(shipment.quantity ?? 1) > 1 ? 's' : ''}` },
                { label: 'Weight',       value: shipment.weight_kg ? `${shipment.weight_kg} kg` : '—' },
                { label: 'Distance',     value: shipment.distance_km ? `${shipment.distance_km} km` : '—' },
                { label: 'Payment',      value: shipment.payment_method?.toUpperCase() ?? '—' },
                { label: 'Created',      value: shipment.created_at ? new Date(shipment.created_at).toLocaleDateString('fr-DZ') : '—' },
                { label: 'Est. Delivery',value: shipment.estimated_delivery ?? '—' },
                { label: 'Commission',   value: shipment.commission ? `${shipment.commission.toLocaleString('fr-DZ')} DZD` : '—' },
              ].map(d => (
                <div key={d.label} className="dash-card-sm" style={{ padding: '14px 16px' }}>
                  <div className="dash-text-faint" style={{ fontSize: '0.72rem', fontFamily: 'Outfit, sans-serif', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{d.label}</div>
                  <div className="dash-text" style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: '0.9rem' }}>{d.value}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* PROOF TAB */}
      {activeTab === 'proof' && hasProof && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="dash-card" style={{ padding: '22px', border: '1px solid rgba(34,197,94,0.25)', background: 'rgba(34,197,94,0.05)' }}>
            <h2 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '1rem', marginBottom: '18px', color: '#22C55E' }}>
              ✅ Delivery Proof
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
              {/* QR Confirmation */}
              <div className="dash-card-sm" style={{ padding: '18px', textAlign: 'center' }}>
                <div style={{ fontSize: '2.5rem', marginBottom: '8px' }}>{shipment.qr_confirmed ? '✅' : '⚠️'}</div>
                <div style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, color: shipment.qr_confirmed ? '#22C55E' : '#F97316', marginBottom: '4px' }}>
                  QR Code {shipment.qr_confirmed ? 'Verified' : 'Not Scanned'}
                </div>
                <div className="dash-text-faint" style={{ fontSize: '0.78rem' }}>{shipment.tracking_code}</div>
              </div>

              {/* Delivery timestamp */}
              {shipment.delivered_at && (
                <div className="dash-card-sm" style={{ padding: '18px', textAlign: 'center' }}>
                  <div style={{ fontSize: '2.5rem', marginBottom: '8px' }}>🕐</div>
                  <div style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, color: '#60A5FA', marginBottom: '4px' }}>Delivery Timestamp</div>
                  <div className="dash-text-muted" style={{ fontSize: '0.85rem' }}>{new Date(shipment.delivered_at).toLocaleString('fr-DZ')}</div>
                </div>
              )}
            </div>
          </div>

          {/* Photo proof */}
          {shipment.proof_photo && (
            <div className="dash-card" style={{ padding: '22px' }}>
              <h2 className="dash-text" style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '1rem', marginBottom: '14px' }}>📸 Photo Proof</h2>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={shipment.proof_photo} alt="Delivery proof" style={{ width: '100%', maxHeight: '400px', objectFit: 'contain', borderRadius: '14px', background: '#000' }} />
            </div>
          )}

          {/* Signature */}
          {shipment.signature && (
            <div className="dash-card" style={{ padding: '22px' }}>
              <h2 className="dash-text" style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '1rem', marginBottom: '14px' }}>✍️ Recipient Signature</h2>
              <div style={{ background: 'white', borderRadius: '12px', padding: '16px' }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={shipment.signature} alt="Signature" style={{ width: '100%', maxHeight: '180px', objectFit: 'contain' }} />
              </div>
              <div className="dash-text-faint" style={{ fontSize: '0.78rem', marginTop: '10px', fontFamily: 'Outfit, sans-serif' }}>
                Signed by recipient at delivery — {shipment.delivered_at ? new Date(shipment.delivered_at).toLocaleString('fr-DZ') : '—'}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
