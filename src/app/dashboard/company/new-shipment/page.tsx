'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { auth } from '@/lib/auth';
import { WILAYAS, calculateShipmentPrice, calculateDeliveryTime, generateTrackingCode } from '@/lib/store';
import { type Profile } from '@/lib/supabase';
import { createShipment, notifyDrivers } from '@/lib/db';
import dynamic from 'next/dynamic';

const ShipmentMap = dynamic(() => import('@/components/Map/ShipmentMap'), { ssr: false });

export default function NewShipmentPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    description: '', weight_kg: '1', quantity: '1',
    from_wilaya: '', to_wilaya: '',
    pickup_address: '', delivery_address: '',
    pickup_lat: 36.7538, pickup_lng: 3.0588,
    delivery_lat: 35.6911, delivery_lng: -0.6417,
    payment_method: 'baridimob',
    distance_km: '',
  });

useEffect(() => {
    const initAuth = async () => {
      const user = await auth.getCurrentUser();
      setProfile(user);
    };
    initAuth();
  }, []);
  

  const set = (k: string, v: string | number) => setForm(f => ({ ...f, [k]: v }));

  const price = form.from_wilaya && form.to_wilaya && form.weight_kg
    ? calculateShipmentPrice(
        parseFloat(form.weight_kg),
        parseInt(form.from_wilaya),
        parseInt(form.to_wilaya),
        form.distance_km ? parseFloat(form.distance_km) : undefined,
        form.quantity ? parseInt(form.quantity) : 1,
      )
    : null;

  const deliveryTime = form.from_wilaya && form.to_wilaya
    ? calculateDeliveryTime(
        parseInt(form.from_wilaya),
        parseInt(form.to_wilaya),
        form.distance_km ? parseFloat(form.distance_km) : undefined,
      )
    : null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!profile) return;
    setLoading(true); setError('');

    try {
      const fromWilaya = WILAYAS.find(w => w.id === parseInt(form.from_wilaya));
      const toWilaya   = WILAYAS.find(w => w.id === parseInt(form.to_wilaya));
      const code = generateTrackingCode();

      const shipment = await createShipment({
        tracking_code: code,
        company_id: profile.id,
        client_name: profile.company_name ?? profile.full_name,
        description: form.description,
        quantity: parseInt(form.quantity) || 1,
        weight_kg: parseFloat(form.weight_kg),
        distance_km: form.distance_km ? parseFloat(form.distance_km) : undefined,
        from_wilaya: parseInt(form.from_wilaya),
        to_wilaya: parseInt(form.to_wilaya),
        from_wilaya_name: fromWilaya?.name_fr,
        to_wilaya_name: toWilaya?.name_fr,
        pickup_address: form.pickup_address,
        delivery_address: form.delivery_address,
        pickup_lat: form.pickup_lat,
        pickup_lng: form.pickup_lng,
        delivery_lat: form.delivery_lat,
        delivery_lng: form.delivery_lng,
        price: price?.total,
        commission: price?.commission,
        payment_method: form.payment_method as 'baridimob' | 'cib' | 'ccp' | 'cash',
        payment_status: 'unpaid',
        estimated_delivery: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      });

      // Notify all drivers
      await notifyDrivers(
        `📦 New delivery available: ${code} · ${fromWilaya?.name_fr ?? '—'} → ${toWilaya?.name_fr ?? '—'}`,
        shipment.id
      );

      setSuccess(code);
      setLoading(false);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to create shipment');
      setLoading(false);
    }
  }

  const inputStyle = {
    width: '100%',
    background: 'var(--dash-input-bg)',
    border: '1px solid var(--dash-border)',
    borderRadius: '12px',
    padding: '12px 14px',
    color: 'var(--dash-text)',
    fontSize: '0.9rem',
    outline: 'none',
    fontFamily: 'Inter, sans-serif',
  };
  const labelStyle = {
    color: 'var(--dash-text-muted)',
    fontSize: '0.82rem',
    fontFamily: 'Outfit, sans-serif',
    fontWeight: 500 as const,
    display: 'block' as const,
    marginBottom: '6px',
  };

  if (success) return (
    <div style={{ maxWidth: '560px', margin: '0 auto', paddingTop: '32px' }}>
      <div style={{ textAlign: 'center', marginBottom: '32px' }}>
        <div style={{ fontSize: '3.5rem', marginBottom: '12px', animation: 'pop 0.4s ease' }}>🎉</div>
        <h2 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: '1.8rem', color: 'var(--dash-text)', marginBottom: '6px' }}>Shipment Booked!</h2>
        <p style={{ color: 'var(--dash-text-muted)', fontSize: '0.9rem' }}>Drivers have been notified. You will be updated when one accepts.</p>
      </div>
      <style>{`@keyframes pop{0%{transform:scale(0)}70%{transform:scale(1.15)}100%{transform:scale(1)}}`}</style>

      <div style={{ background: 'rgba(249,115,22,0.12)', border: '1px solid rgba(249,115,22,0.35)', borderRadius: '18px', padding: '20px 24px', marginBottom: '20px', textAlign: 'center' }}>
        <div style={{ color: 'var(--dash-text-muted)', fontSize: '0.78rem', fontFamily: 'Outfit, sans-serif', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '8px' }}>Tracking Code</div>
        <div style={{ fontSize: '1.5rem', fontFamily: 'Outfit, sans-serif', fontWeight: 900, color: '#F97316', letterSpacing: '2px', marginBottom: '12px' }}>{success}</div>
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '10px' }}>
          <div style={{ background: 'white', padding: '14px', borderRadius: '14px', display: 'inline-block' }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`https://api.qrserver.com/v1/create-qr-code/?size=140x140&data=${encodeURIComponent(typeof window !== 'undefined' ? `${window.location.origin}/track?code=${success}` : success)}`}
              alt={`QR for ${success}`} width={140} height={140}
              style={{ display: 'block', borderRadius: '6px' }}
            />
          </div>
        </div>
        <p style={{ color: 'var(--dash-text-faint)', fontSize: '0.75rem', fontFamily: 'Outfit, sans-serif' }}>Scan to share tracking link</p>
      </div>

      <div className="dash-card" style={{ padding: '18px 22px', marginBottom: '24px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
          {[
            { label: 'Packages', value: `${form.quantity || 1} unit${parseInt(form.quantity) > 1 ? 's' : ''}` },
            { label: 'Weight', value: `${form.weight_kg} kg` },
            { label: 'From', value: WILAYAS.find(w => w.id === parseInt(form.from_wilaya))?.name_fr ?? '—' },
            { label: 'To',   value: WILAYAS.find(w => w.id === parseInt(form.to_wilaya))?.name_fr ?? '—' },
            ...(form.distance_km ? [{ label: 'Distance', value: `${form.distance_km} km` }] : []),
            { label: 'Payment', value: form.payment_method.toUpperCase() },
            ...(price ? [{ label: 'Total Price', value: `${price.total.toLocaleString('fr-DZ')} DZD` }] : []),
          ].map(d => (
            <div key={d.label} className="dash-card-sm" style={{ padding: '12px 14px' }}>
              <div className="dash-text-faint" style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '4px', fontFamily: 'Outfit, sans-serif' }}>{d.label}</div>
              <div className="dash-text" style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: '0.88rem' }}>{d.value}</div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
        <button onClick={() => setSuccess('')} className="btn-primary">📦 Book Another</button>
        <button
          onClick={() => {
            const fromName = WILAYAS.find(w => w.id === parseInt(form.from_wilaya))?.name_fr ?? '—';
            const toName   = WILAYAS.find(w => w.id === parseInt(form.to_wilaya))?.name_fr ?? '—';
            const dt = calculateDeliveryTime(parseInt(form.from_wilaya), parseInt(form.to_wilaya), form.distance_km ? parseFloat(form.distance_km) : undefined);
            const win = window.open('', '_blank');
            if (!win) return;
            win.document.write(`<!DOCTYPE html><html><head><meta charset='utf-8'><title>Receipt ${success}</title><style>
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
              <div class='header'><div class='logo'>Fret<span>-DZ</span></div><h2>Shipment Receipt</h2><div class='code'>${success}</div></div>
              <table>
                <tr><td>From</td><td>${fromName}</td></tr>
                <tr><td>To</td><td>${toName}</td></tr>
                <tr><td>Packages</td><td>${form.quantity || 1} unit(s)</td></tr>
                <tr><td>Weight</td><td>${form.weight_kg} kg</td></tr>
                ${form.distance_km ? `<tr><td>Distance</td><td>${form.distance_km} km</td></tr>` : ''}
                <tr><td>Est. Delivery</td><td>${dt.icon} ${dt.label}</td></tr>
                <tr><td>Payment</td><td>${form.payment_method.toUpperCase()}</td></tr>
                ${price ? `<tr><td>Subtotal</td><td>${price.subtotal.toLocaleString('fr-DZ')} DZD</td></tr>` : ''}
                ${price ? `<tr><td>Platform Fee (10%)</td><td>${price.commission.toLocaleString('fr-DZ')} DZD</td></tr>` : ''}
                ${price ? `<tr class='total-row'><td>Total</td><td>${price.total.toLocaleString('fr-DZ')} DZD</td></tr>` : ''}
              </table>
              <div class='footer'>Issued by FRET-DZ Platform · ${new Date().toLocaleDateString('fr-DZ')} · contact@fret-dz.com</div>
              <br/><button onclick='window.print()' style='margin:16px auto;display:block;padding:10px 28px;background:#F97316;color:white;border:none;border-radius:8px;font-size:1rem;cursor:pointer;'>🖨️ Print / Save PDF</button>
            </body></html>`);
            win.document.close();
          }}
          className="dash-tag"
          style={{ borderRadius: '50px', padding: '12px 24px', color: 'var(--dash-text)', cursor: 'pointer', fontFamily: 'Outfit, sans-serif', fontWeight: 600, border: '1px solid var(--dash-border)', display: 'inline-flex', alignItems: 'center', gap: '8px' }}
        >
          🧾 Download Receipt
        </button>
        <button onClick={() => router.push('/dashboard/company/shipments')} className="dash-tag" style={{ borderRadius: '50px', padding: '12px 24px', color: 'var(--dash-text)', cursor: 'pointer', fontFamily: 'Outfit, sans-serif', fontWeight: 600, border: '1px solid var(--dash-border)' }}>
          📋 View All Shipments
        </button>
      </div>
    </div>
  );

  return (
    <div>
      <div style={{ marginBottom: '28px' }}>
        <h1 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: '1.8rem', marginBottom: '6px' }}>Book a New Shipment</h1>
        <p className="dash-text-muted" style={{ fontSize: '0.9rem' }}>Standard delivery only — arrives in 2–5 business days across Algeria</p>
      </div>

      <form onSubmit={handleSubmit}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
          {/* Left column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <div className="dash-card" style={{ padding: '22px' }}>
              <h3 className="dash-text" style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, marginBottom: '16px', fontSize: '1rem' }}>📦 Cargo Details</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div>
                  <label style={labelStyle}>Description</label>
                  <textarea required value={form.description} onChange={e => set('description', e.target.value)}
                    placeholder="Electronics, clothing, food products…" rows={3}
                    style={{ ...inputStyle, resize: 'vertical' }}
                    onFocus={e => (e.currentTarget.style.borderColor = '#F97316')}
                    onBlur={e => (e.currentTarget.style.borderColor = 'var(--dash-border)')} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={labelStyle}>Number of Packages</label>
                    <input type="number" min="1" step="1" required value={form.quantity}
                      onChange={e => set('quantity', e.target.value)} style={inputStyle}
                      placeholder="1"
                      onFocus={e => (e.currentTarget.style.borderColor = '#F97316')}
                      onBlur={e => (e.currentTarget.style.borderColor = 'var(--dash-border)')} />
                  </div>
                  <div>
                    <label style={labelStyle}>Total Weight (kg)</label>
                    <input type="number" min="0.1" step="0.1" required value={form.weight_kg}
                      onChange={e => set('weight_kg', e.target.value)} style={inputStyle}
                      onFocus={e => (e.currentTarget.style.borderColor = '#F97316')}
                      onBlur={e => (e.currentTarget.style.borderColor = 'var(--dash-border)')} />
                  </div>
                </div>
              </div>
            </div>

            <div className="dash-card" style={{ padding: '22px' }}>
              <h3 className="dash-text" style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, marginBottom: '16px', fontSize: '1rem' }}>📍 Route</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div>
                  <label style={labelStyle}>From Wilaya</label>
                  <select required value={form.from_wilaya} onChange={e => set('from_wilaya', e.target.value)} style={{ ...inputStyle, cursor: 'pointer' }}
                    onFocus={e => (e.currentTarget.style.borderColor = '#F97316')}
                    onBlur={e => (e.currentTarget.style.borderColor = 'var(--dash-border)')}>
                    <option value="">Select origin wilaya</option>
                    {WILAYAS.map(w => <option key={w.id} value={w.id}>{w.id.toString().padStart(2,'0')} — {w.name_fr}</option>)}
                  </select>
                </div>
                <div>
                  <label style={labelStyle}>To Wilaya</label>
                  <select required value={form.to_wilaya} onChange={e => set('to_wilaya', e.target.value)} style={{ ...inputStyle, cursor: 'pointer' }}
                    onFocus={e => (e.currentTarget.style.borderColor = '#F97316')}
                    onBlur={e => (e.currentTarget.style.borderColor = 'var(--dash-border)')}>
                    <option value="">Select destination wilaya</option>
                    {WILAYAS.map(w => <option key={w.id} value={w.id}>{w.id.toString().padStart(2,'0')} — {w.name_fr}</option>)}
                  </select>
                </div>
                <div>
                  <label style={labelStyle}>Pickup Address</label>
                  <input value={form.pickup_address} onChange={e => set('pickup_address', e.target.value)} placeholder="Street, city" style={inputStyle}
                    onFocus={e => (e.currentTarget.style.borderColor = '#F97316')}
                    onBlur={e => (e.currentTarget.style.borderColor = 'var(--dash-border)')} />
                </div>
                <div>
                  <label style={labelStyle}>Delivery Address</label>
                  <input value={form.delivery_address} onChange={e => set('delivery_address', e.target.value)} placeholder="Street, city" style={inputStyle}
                    onFocus={e => (e.currentTarget.style.borderColor = '#F97316')}
                    onBlur={e => (e.currentTarget.style.borderColor = 'var(--dash-border)')} />
                </div>
                <div>
                  <label style={labelStyle}>Delivery Distance (km) <span className="dash-text-faint" style={{ fontWeight: 400 }}>— optional</span></label>
                  <input type="number" min="1" step="1" value={form.distance_km}
                    onChange={e => set('distance_km', e.target.value)} placeholder="e.g. 120"
                    style={inputStyle}
                    onFocus={e => (e.currentTarget.style.borderColor = '#F97316')}
                    onBlur={e => (e.currentTarget.style.borderColor = 'var(--dash-border)')} />
                </div>
              </div>
            </div>

            {/* Payment Method */}
            <div className="dash-card" style={{ padding: '22px' }}>
              <h3 className="dash-text" style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, marginBottom: '16px', fontSize: '1rem' }}>💳 Payment Method</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                {[
                  { value: 'baridimob', label: 'BaridiMob', icon: '📱' },
                  { value: 'cib', label: 'CIB Card', icon: '💳' },
                  { value: 'ccp', label: 'CCP', icon: '🏦' },
                  { value: 'cash', label: 'Cash', icon: '💵' },
                ].map(pm => (
                  <button key={pm.value} type="button" onClick={() => set('payment_method', pm.value)} style={{
                    background: form.payment_method === pm.value ? 'rgba(249,115,22,0.15)' : 'var(--dash-card)',
                    border: `2px solid ${form.payment_method === pm.value ? '#F97316' : 'var(--dash-border)'}`,
                    borderRadius: '12px', padding: '12px', cursor: 'pointer', transition: 'all 0.2s', textAlign: 'center',
                  }}>
                    <div style={{ fontSize: '1.4rem', marginBottom: '4px' }}>{pm.icon}</div>
                    <div style={{ color: form.payment_method === pm.value ? '#F97316' : 'var(--dash-text-muted)', fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: '0.82rem' }}>{pm.label}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            {/* Map */}
            <div className="dash-card" style={{ padding: '22px', flex: 1 }}>
              <h3 className="dash-text" style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, marginBottom: '14px', fontSize: '1rem' }}>🗺️ Select Locations on Map</h3>
              <div style={{ height: '340px', borderRadius: '12px', overflow: 'hidden' }}>
                <ShipmentMap
                  pickupLat={form.pickup_lat} pickupLng={form.pickup_lng}
                  deliveryLat={form.delivery_lat} deliveryLng={form.delivery_lng}
                  pickupWilayaId={form.from_wilaya ? parseInt(form.from_wilaya) : undefined}
                  deliveryWilayaId={form.to_wilaya ? parseInt(form.to_wilaya) : undefined}
                  pickupWilayaName={WILAYAS.find(w => w.id === parseInt(form.from_wilaya))?.name_fr}
                  deliveryWilayaName={WILAYAS.find(w => w.id === parseInt(form.to_wilaya))?.name_fr}
                  onPickupChange={(lat, lng) => { set('pickup_lat', lat); set('pickup_lng', lng); }}
                  onDeliveryChange={(lat, lng) => { set('delivery_lat', lat); set('delivery_lng', lng); }}
                  mode="edit"
                />
              </div>
              <p className="dash-text-faint" style={{ fontSize: '0.75rem', marginTop: '10px' }}>
                🟠 Click to set pickup · 🔵 Right-click to set delivery
              </p>
            </div>

              {(price || deliveryTime) && (
              <div style={{ background: 'rgba(249,115,22,0.08)', border: '1px solid rgba(249,115,22,0.25)', borderRadius: '18px', padding: '22px' }}>
                <h3 className="dash-text" style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, marginBottom: '14px', fontSize: '1rem' }}>💰 Price Estimate</h3>
                {/* Delivery time badge */}
                {deliveryTime && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px', padding: '10px 14px', background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.25)', borderRadius: '10px' }}>
                    <span style={{ fontSize: '1.3rem' }}>{deliveryTime.icon}</span>
                    <div>
                      <div className="dash-text" style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '0.88rem' }}>Est. Delivery: {deliveryTime.days} days</div>
                      <div className="dash-text-muted" style={{ fontSize: '0.75rem' }}>{deliveryTime.label}</div>
                    </div>
                  </div>
                )}
                {price && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {[
                      { label: 'Base Fare',       value: `${price.breakdown.base.toLocaleString('fr-DZ')} DZD` },
                      { label: `Distance (${price.breakdown.km.toLocaleString('fr-DZ')} km × 3.5)`, value: `${price.breakdown.distance.toLocaleString('fr-DZ')} DZD` },
                      { label: `Weight (${form.weight_kg} kg × 100)`, value: `${price.breakdown.weight.toLocaleString('fr-DZ')} DZD` },
                      ...(price.breakdown.quantity > 0 ? [{ label: `Extra Packages (${(parseInt(form.quantity)||1)-1} × 80)`, value: `${price.breakdown.quantity.toLocaleString('fr-DZ')} DZD` }] : []),
                      { label: 'Subtotal', value: `${price.subtotal.toLocaleString('fr-DZ')} DZD` },
                      { label: 'Platform Fee (10%)', value: `${price.commission.toLocaleString('fr-DZ')} DZD` },
                    ].map(row => (
                      <div key={row.label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem' }}>
                        <span className="dash-text-muted">{row.label}</span>
                        <span className="dash-text" style={{ fontFamily: 'Outfit, sans-serif' }}>{row.value}</span>
                      </div>
                    ))}
                    <div style={{ borderTop: '1px solid rgba(249,115,22,0.3)', paddingTop: '10px', display: 'flex', justifyContent: 'space-between' }}>
                      <span className="dash-text" style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700 }}>Total</span>
                      <span style={{ color: '#F97316', fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: '1.1rem' }}>{price.total.toLocaleString('fr-DZ')} DZD</span>
                    </div>
                  </div>
                )}
              </div>
              )}
          </div>
        </div>

        {error && <div style={{ marginTop: '16px', background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: '12px', padding: '12px 16px', color: '#FCA5A5', fontSize: '0.88rem' }}>{error}</div>}

        <div style={{ marginTop: '24px', display: 'flex', gap: '12px' }}>
          <button type="submit" disabled={loading} className="btn-primary" style={{ opacity: loading ? 0.7 : 1 }}>
            {loading ? 'Booking…' : '✅ Confirm & Book Shipment'}
          </button>
          <button type="button" onClick={() => router.push('/dashboard/company')} className="dash-tag" style={{ borderRadius: '50px', padding: '12px 24px', color: 'var(--dash-text)', cursor: 'pointer', fontFamily: 'Outfit, sans-serif', fontWeight: 600 }}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
