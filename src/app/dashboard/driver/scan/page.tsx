'use client';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { store, type Shipment as LocalShipment } from '@/lib/store';
import { getShipmentByTracking, updateShipmentStatus, addNotification } from '@/lib/db';
import { type Shipment } from '@/lib/supabase';

type ShipmentType = Shipment | LocalShipment;

export default function QRScanPage() {
  const router = useRouter();
  const [scanning, setScanning] = useState(false);
  const [shipment, setShipment] = useState<ShipmentType | null>(null);
  const [error, setError] = useState('');
  const [manualCode, setManualCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [updated, setUpdated] = useState(false);

  const STATUS_NEXT: Record<string, string> = {
    accepted: 'picked_up', picked_up: 'in_transit',
    in_transit: 'near_destination', near_destination: 'delivered',
  };
  const STATUS_NEXT_LABEL: Record<string, string> = {
    accepted: 'Mark Picked Up', picked_up: 'Mark In Transit',
    in_transit: 'Mark Near Destination', near_destination: 'Mark Delivered',
  };

  useEffect(() => { /* auth is handled by layout */ }, []);

  async function startCamera() {
    try {
      setError('');
      setScanning(true);
      const { Html5Qrcode } = await import('html5-qrcode');
      const qr = new Html5Qrcode('qr-reader');
      await qr.start({ facingMode: 'environment' }, { fps: 10, qrbox: 250 }, async (text) => {
        await qr.stop();
        setScanning(false);
        lookupShipment(text);
      }, undefined);
    } catch {
      setScanning(false);
      setError('Camera not available. Use manual entry below.');
    }
  }

  async function lookupShipment(code: string) {
    setLoading(true);
    setError('');

    const foundDb = await getShipmentByTracking(code.trim());
    if (foundDb) {
      setShipment(foundDb);
      setLoading(false);
      return;
    }

    const foundLocal = store.getAllShipments().find(s =>
      s.tracking_code.toLowerCase() === code.toLowerCase()
    );
    if (!foundLocal) {
      setError(`No shipment found for code: ${code}`);
      setLoading(false);
      return;
    }
    setShipment(foundLocal);
    setLoading(false);
  }

  async function updateStatus() {
    if (!shipment) return;
    // If near destination, go to full delivery confirmation flow
    if (shipment.status === 'near_destination') {
      router.push(`/dashboard/driver/confirm-delivery/${shipment.id}`);
      return;
    }
    const nextStatus = STATUS_NEXT[shipment.status];
    if (!nextStatus) { setError('This shipment cannot be updated further.'); return; }
    setLoading(true);

    try {
      let updated: ShipmentType | undefined = undefined;

      if (typeof shipment.id === 'number') {
        updated = await updateShipmentStatus(shipment.id, nextStatus as Shipment['status']);
        if (updated?.company_id) {
          await addNotification({
            user_id: updated.company_id,
            type: 'status_update',
            message: `📦 Your shipment ${updated.tracking_code} is now ${nextStatus.replace(/_/g, ' ')}`,
            shipment_id: updated.id,
          });
        }
      } else if (typeof shipment.id === 'string') {
        updated = store.updateShipmentStatus(shipment.id, nextStatus as Shipment['status']);
        if (updated) store.notifyStatusUpdate(updated, nextStatus as Shipment['status']);
      }

      if (!updated) {
        setError('Unable to update shipment status.');
      } else {
        setShipment(updated);
        setUpdated(true);
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to update shipment status');
    } finally {
      setLoading(false);
    }
  }

  if (updated) return (
    <div style={{ maxWidth: '480px', margin: '0 auto', textAlign: 'center', paddingTop: '40px' }}>
      <div style={{ fontSize: '3.5rem', marginBottom: '16px' }}>✅</div>
      <h2 className="dash-text" style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: '1.8rem', marginBottom: '8px' }}>Status Updated!</h2>
      <p className="dash-text-muted" style={{ marginBottom: '24px' }}>
        Shipment <strong style={{ color: '#F97316' }}>{shipment?.tracking_code}</strong> updated to{' '}
        <strong style={{ color: '#22C55E' }}>{STATUS_NEXT[shipment?.status ?? '']?.replace(/_/g, ' ')}</strong>
      </p>
      <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
        <button className="btn-primary" onClick={() => { setUpdated(false); setShipment(null); setManualCode(''); }}>Scan Another</button>
        <button onClick={() => router.push('/dashboard/driver')} className="dash-tag"
          style={{ borderRadius: '50px', padding: '12px 22px', color: 'var(--dash-text)', cursor: 'pointer', fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: '0.9rem' }}>
          Back to Dashboard
        </button>
      </div>
    </div>
  );

  return (
    <div style={{ maxWidth: '560px', margin: '0 auto' }}>
      <div style={{ marginBottom: '28px' }}>
        <h1 className="dash-text" style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: '1.8rem', marginBottom: '6px' }}>📷 Scan Shipment QR</h1>
        <p className="dash-text-muted" style={{ fontSize: '0.9rem' }}>Scan the QR code on the package to update its status</p>
      </div>

      {/* Camera reader */}
      <div className="dash-card" style={{ padding: '24px', marginBottom: '20px', textAlign: 'center' }}>
        <div id="qr-reader" style={{ width: '100%', maxWidth: '360px', margin: '0 auto', borderRadius: '12px', overflow: 'hidden' }} />
        {!scanning && !shipment && (
          <button className="btn-primary" onClick={startCamera} style={{ marginTop: '16px' }}>
            📷 Start Camera Scanner
          </button>
        )}
        {scanning && <p className="dash-text-muted" style={{ marginTop: '12px', fontFamily: 'Outfit, sans-serif' }}>Scanning… point at QR code</p>}
      </div>

      {/* Manual entry */}
      {!shipment && (
        <div className="dash-card" style={{ padding: '22px', marginBottom: '20px' }}>
          <h3 className="dash-text" style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, marginBottom: '14px', fontSize: '1rem' }}>⌨️ Or enter code manually</h3>
          <div style={{ display: 'flex', gap: '10px' }}>
            <input
              value={manualCode}
              onChange={e => setManualCode(e.target.value.toUpperCase())}
              placeholder="FDZ-2025-XXXXXX"
              className="dash-input"
              style={{ flex: 1, padding: '12px 14px', fontSize: '0.9rem', borderRadius: '12px' }}
              onFocus={e => (e.currentTarget.style.borderColor = '#F97316')}
              onBlur={e => (e.currentTarget.style.borderColor = 'var(--dash-border)')}
              onKeyDown={e => e.key === 'Enter' && lookupShipment(manualCode)}
            />
            <button className="btn-primary" onClick={() => lookupShipment(manualCode)} disabled={!manualCode || loading} style={{ padding: '12px 20px', opacity: !manualCode || loading ? 0.6 : 1 }}>
              {loading ? '…' : 'Find'}
            </button>
          </div>
        </div>
      )}

      {error && <div style={{ background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: '12px', padding: '14px', marginBottom: '16px', color: '#FCA5A5', fontSize: '0.88rem' }}>{error}</div>}

      {/* Shipment found */}
      {shipment && (
        <div style={{ background: 'rgba(249,115,22,0.08)', border: '1px solid rgba(249,115,22,0.25)', borderRadius: '18px', padding: '24px' }}>
          <h3 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, color: '#F97316', marginBottom: '12px' }}>{shipment.tracking_code}</h3>
          <div className="dash-text" style={{ fontSize: '0.9rem', marginBottom: '6px' }}>
            Current status: <strong>{shipment.status.replace(/_/g, ' ')}</strong>
          </div>
          {STATUS_NEXT[shipment.status] ? (
            <>
              <div className="dash-text-muted" style={{ fontSize: '0.85rem', marginBottom: '18px' }}>
                → Will update to: <strong style={{ color: '#22C55E' }}>{STATUS_NEXT[shipment.status].replace(/_/g, ' ')}</strong>
              </div>
              <button className="btn-primary" onClick={updateStatus} disabled={loading} style={{ opacity: loading ? 0.6 : 1 }}>
                {loading ? 'Updating…' : STATUS_NEXT_LABEL[shipment.status]}
              </button>
            </>
          ) : (
            <div style={{ color: '#22C55E', fontFamily: 'Outfit, sans-serif', fontWeight: 700 }}>✅ Shipment already delivered</div>
          )}
          <button onClick={() => { setShipment(null); setManualCode(''); }} className="dash-text-faint"
            style={{ marginTop: '12px', background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'Outfit, sans-serif', fontSize: '0.85rem', display: 'block' }}>
            ← Search another code
          </button>
        </div>
      )}
    </div>
  );
}
