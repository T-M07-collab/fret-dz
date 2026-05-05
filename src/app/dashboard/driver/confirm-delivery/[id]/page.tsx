'use client';
import { useEffect, useRef, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { store, type Shipment as LocalShipment } from '@/lib/store';
import { getShipmentById, confirmDelivery } from '@/lib/db';
import { type Shipment as DbShipment } from '@/lib/supabase';

type Step = 'qr' | 'photo' | 'signature' | 'done';
type ShipmentType = DbShipment | LocalShipment;

export default function ConfirmDeliveryPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [shipment, setShipment] = useState<ShipmentType | null>(null);
  const [isLocal, setIsLocal] = useState(false);
  const [step, setStep] = useState<Step>('qr');
  const [qrConfirmed, setQrConfirmed] = useState(false);
  const [photo, setPhoto] = useState<string>('');
  const [signature, setSignature] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Canvas for signature
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const loadShipment = async () => {
      const numericId = Number(id);
      if (!Number.isNaN(numericId)) {
        const dbShipment = await getShipmentById(numericId);
        if (dbShipment) {
          setShipment(dbShipment);
          setIsLocal(false);
          return;
        }
      }

      const localShipment = store.getShipmentById(id as string);
      if (localShipment) {
        setShipment(localShipment);
        setIsLocal(true);
        return;
      }

      setShipment(null);
    };
    loadShipment();
  }, [id]);

  // ---- Signature canvas ----
  function startDraw(e: React.MouseEvent | React.TouchEvent) {
    drawing.current = true;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    const rect = canvas.getBoundingClientRect();
    const x = 'touches' in e ? e.touches[0].clientX - rect.left : (e as React.MouseEvent).clientX - rect.left;
    const y = 'touches' in e ? e.touches[0].clientY - rect.top  : (e as React.MouseEvent).clientY - rect.top;
    ctx.beginPath();
    ctx.moveTo(x, y);
  }
  function draw(e: React.MouseEvent | React.TouchEvent) {
    if (!drawing.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    const rect = canvas.getBoundingClientRect();
    const x = 'touches' in e ? e.touches[0].clientX - rect.left : (e as React.MouseEvent).clientX - rect.left;
    const y = 'touches' in e ? e.touches[0].clientY - rect.top  : (e as React.MouseEvent).clientY - rect.top;
    ctx.lineTo(x, y);
    ctx.strokeStyle = '#F97316';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.stroke();
  }
  function endDraw() {
    drawing.current = false;
    if (canvasRef.current) setSignature(canvasRef.current.toDataURL());
  }
  function clearSig() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.getContext('2d')!.clearRect(0, 0, canvas.width, canvas.height);
    setSignature('');
  }

  // ---- Photo upload ----
  function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => setPhoto(ev.target?.result as string);
    reader.readAsDataURL(file);
  }

  // ---- Final submit ----
  async function handleSubmit() {
    if (!shipment) return;
    setSubmitting(true);

    try {
      if (!isLocal && typeof shipment.id === 'number') {
        await confirmDelivery(shipment.id, {
          photo,
          signature,
          qr_confirmed: qrConfirmed,
        }, shipment.company_id, shipment.tracking_code);
      } else {
        store.confirmDelivery(id as string, {
          photo,
          signature,
          qr_confirmed: qrConfirmed,
        });
      }
      setStep('done');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to confirm delivery');
    } finally {
      setSubmitting(false);
    }
  }

  if (!shipment) return (
    <div className="dash-text-faint" style={{ textAlign: 'center', padding: '60px', fontFamily: 'Outfit, sans-serif' }}>
      Shipment not found.
    </div>
  );

  const steps: { key: Step; label: string; icon: string }[] = [
    { key: 'qr',        label: 'QR Confirm',  icon: '📱' },
    { key: 'photo',     label: 'Proof Photo', icon: '📸' },
    { key: 'signature', label: 'Signature',   icon: '✍️' },
  ];

  if (step === 'done') return (
    <div style={{ maxWidth: '520px', margin: '0 auto', paddingTop: '40px', textAlign: 'center' }}>
      <div style={{ fontSize: '4rem', marginBottom: '16px', animation: 'pop 0.5s ease' }}>🎉</div>
      <style>{`@keyframes pop{0%{transform:scale(0)}70%{transform:scale(1.2)}100%{transform:scale(1)}}`}</style>
      <h1 className="dash-text" style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: '2rem', marginBottom: '10px' }}>Delivery Confirmed!</h1>
      <p className="dash-text-muted" style={{ marginBottom: '24px', fontSize: '0.95rem' }}>
        The company has been notified that <span style={{ color: '#F97316', fontWeight: 700 }}>{shipment.tracking_code}</span> was delivered successfully.
      </p>

      {/* Summary card */}
      <div style={{ background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.25)', borderRadius: '18px', padding: '20px 24px', marginBottom: '24px', textAlign: 'left' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
          {[
            { label: 'Tracking', value: shipment.tracking_code },
            { label: 'Delivered At', value: new Date().toLocaleTimeString('fr-DZ') },
            { label: 'QR Verified', value: qrConfirmed ? '✅ Yes' : '—' },
            { label: 'Photo Proof', value: photo ? '✅ Uploaded' : '—' },
            { label: 'Signature', value: signature ? '✅ Captured' : '—' },
            { label: 'Commission', value: `${(shipment.commission ?? 0).toLocaleString('fr-DZ')} DZD` },
          ].map(d => (
            <div key={d.label}>
              <div className="dash-text-faint" style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.5px', fontFamily: 'Outfit, sans-serif', marginBottom: '3px' }}>{d.label}</div>
              <div className="dash-text" style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: '0.88rem' }}>{d.value}</div>
            </div>
          ))}
        </div>
      </div>

      {photo && (
        <div style={{ marginBottom: '20px' }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photo} alt="Proof" style={{ width: '100%', borderRadius: '14px', border: '1px solid var(--dash-border)', maxHeight: '200px', objectFit: 'cover' }} />
        </div>
      )}

      <button onClick={() => router.push('/dashboard/driver')} className="btn-primary" style={{ fontSize: '1rem', padding: '14px 32px' }}>
        ← Back to Dashboard
      </button>
    </div>
  );

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ marginBottom: '32px' }}>
        <h1 className="dash-text" style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: '1.8rem', marginBottom: '6px' }}>Confirm Delivery</h1>
        <p className="dash-text-muted" style={{ fontSize: '0.9rem' }}>
          {shipment.tracking_code} · {shipment.from_wilaya_name} → {shipment.to_wilaya_name}
        </p>
      </div>

      {/* Progress */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '32px' }}>
        {steps.map((s, i) => {
          const isDone = steps.findIndex(x => x.key === step) > i;
          const isActive = s.key === step;
          return (
            <div key={s.key} style={{ flex: 1, textAlign: 'center' }}>
              <div style={{
                height: '4px', borderRadius: '4px', marginBottom: '8px',
                background: isDone ? '#22C55E' : isActive ? '#F97316' : 'var(--dash-border)',
                transition: 'background 0.3s',
              }} />
              <div style={{ fontSize: '1.2rem', marginBottom: '2px' }}>{s.icon}</div>
              <div style={{ fontSize: '0.72rem', fontFamily: 'Outfit, sans-serif', color: isActive ? '#F97316' : isDone ? '#22C55E' : 'var(--dash-text-faint)' }}>{s.label}</div>
            </div>
          );
        })}
      </div>

      {/* Step: QR Confirmation */}
      {step === 'qr' && (
        <div className="dash-card" style={{ padding: '32px', textAlign: 'center' }}>
          <div style={{ fontSize: '3rem', marginBottom: '16px' }}>📱</div>
          <h2 className="dash-text" style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '1.3rem', marginBottom: '10px' }}>Scan or Verify QR Code</h2>
          <p className="dash-text-muted" style={{ fontSize: '0.88rem', marginBottom: '24px' }}>
            Show this QR code to the recipient or scan their confirmation code.
          </p>

          {/* QR Display */}
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '24px' }}>
            <div style={{ background: 'white', padding: '16px', borderRadius: '16px', display: 'inline-block' }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(`FRETDZ-DELIVERY-${shipment.tracking_code}`)}`}
                alt="Delivery QR" width={160} height={160}
                style={{ display: 'block', borderRadius: '8px' }}
              />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button onClick={() => { setQrConfirmed(true); setStep('photo'); }}
              className="btn-primary" style={{ padding: '12px 28px' }}>
              ✅ QR Confirmed — Continue
            </button>
            <button onClick={() => setStep('photo')} className="dash-tag"
              style={{ borderRadius: '50px', padding: '12px 24px', color: 'var(--dash-text-muted)', fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: '0.9rem', cursor: 'pointer' }}>
              Skip QR
            </button>
          </div>
        </div>
      )}

      {/* Step: Photo Proof */}
      {step === 'photo' && (
        <div className="dash-card" style={{ padding: '32px' }}>
          <div style={{ textAlign: 'center', marginBottom: '24px' }}>
            <div style={{ fontSize: '3rem', marginBottom: '12px' }}>📸</div>
            <h2 className="dash-text" style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '1.3rem', marginBottom: '8px' }}>Upload Proof Photo</h2>
            <p className="dash-text-muted" style={{ fontSize: '0.88rem' }}>Take a photo of the delivered goods at the destination.</p>
          </div>

          <input ref={fileInputRef} type="file" accept="image/*" capture="environment"
            onChange={handlePhotoUpload} style={{ display: 'none' }} />

          {photo ? (
            <div style={{ marginBottom: '20px' }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photo} alt="Proof" style={{ width: '100%', borderRadius: '14px', border: '2px solid rgba(34,197,94,0.4)', maxHeight: '280px', objectFit: 'cover' }} />
              <button onClick={() => setPhoto('')}
                style={{ marginTop: '10px', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: '50px', padding: '8px 18px', color: '#EF4444', fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: '0.82rem', cursor: 'pointer', display: 'block', margin: '10px auto 0' }}>
                🗑️ Remove Photo
              </button>
            </div>
          ) : (
            <button onClick={() => fileInputRef.current?.click()}
              style={{ width: '100%', height: '160px', background: 'rgba(249,115,22,0.08)', border: '2px dashed rgba(249,115,22,0.3)', borderRadius: '14px', color: '#F97316', fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: '1rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', marginBottom: '20px' }}>
              <span style={{ fontSize: '2rem' }}>📷</span> Click to Take / Upload Photo
            </button>
          )}

          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button onClick={() => setStep('signature')} className="btn-primary" style={{ padding: '12px 28px', opacity: photo ? 1 : 0.6 }}
              disabled={!photo}>
              Continue → Signature
            </button>
            <button onClick={() => setStep('signature')} className="dash-tag"
              style={{ borderRadius: '50px', padding: '12px 24px', color: 'var(--dash-text-muted)', fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: '0.9rem', cursor: 'pointer' }}>
              Skip Photo
            </button>
          </div>
        </div>
      )}

      {/* Step: Digital Signature */}
      {step === 'signature' && (
        <div className="dash-card" style={{ padding: '32px' }}>
          <div style={{ textAlign: 'center', marginBottom: '24px' }}>
            <div style={{ fontSize: '3rem', marginBottom: '12px' }}>✍️</div>
            <h2 className="dash-text" style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '1.3rem', marginBottom: '8px' }}>Digital Signature</h2>
            <p className="dash-text-muted" style={{ fontSize: '0.88rem' }}>Ask the recipient to sign below to confirm receipt.</p>
          </div>

          <div style={{ border: '2px solid rgba(249,115,22,0.3)', borderRadius: '14px', background: 'var(--dash-input-bg)', overflow: 'hidden', marginBottom: '16px', touchAction: 'none' }}>
            <canvas
              ref={canvasRef}
              width={550} height={200}
              style={{ width: '100%', cursor: 'crosshair', display: 'block' }}
              onMouseDown={startDraw} onMouseMove={draw} onMouseUp={endDraw} onMouseLeave={endDraw}
              onTouchStart={startDraw} onTouchMove={draw} onTouchEnd={endDraw}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '24px' }}>
            <button onClick={clearSig}
              style={{ background: 'rgba(148,163,184,0.1)', border: '1px solid rgba(148,163,184,0.2)', borderRadius: '50px', padding: '7px 16px', color: '#94A3B8', fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: '0.8rem', cursor: 'pointer' }}>
              🗑️ Clear
            </button>
          </div>

          {error && <div style={{ background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: '10px', padding: '11px 14px', color: '#FCA5A5', fontSize: '0.85rem', marginBottom: '16px' }}>{error}</div>}

          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button
              onClick={() => {
                if (!signature && !photo && !qrConfirmed) { setError('Please provide at least one proof (QR, photo, or signature)'); return; }
                handleSubmit();
              }}
              disabled={submitting}
              style={{ background: 'linear-gradient(135deg,#22C55E,#16A34A)', border: 'none', borderRadius: '14px', padding: '14px 32px', color: 'white', fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '1rem', cursor: submitting ? 'not-allowed' : 'pointer', boxShadow: '0 4px 20px rgba(34,197,94,0.3)', opacity: submitting ? 0.7 : 1 }}>
              {submitting ? 'Confirming…' : '🎉 Confirm Delivery'}
            </button>
            <button onClick={() => setStep('photo')} className="dash-tag"
              style={{ borderRadius: '50px', padding: '14px 24px', color: 'var(--dash-text-muted)', fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: '0.9rem', cursor: 'pointer' }}>
              ← Back
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
