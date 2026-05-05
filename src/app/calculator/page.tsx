'use client';
import { useState } from 'react';
import { calculateShipmentPrice, WILAYAS } from '@/lib/store';
import Link from 'next/link';

type VehicleType = 'Moto' | 'Fourgon' | 'Camionnette' | 'Camion léger' | 'Semi-remorque';
type Urgency = 'standard' | 'priority' | 'express';

const VEHICLES: { type: VehicleType; icon: string; desc: string; cap: string; multiplier: number }[] = [
  { type: 'Moto',          icon: '🏍️', desc: 'Motorcycle',   cap: 'Up to 20 kg',    multiplier: 0.8  },
  { type: 'Fourgon',       icon: '🚐', desc: 'Van',          cap: 'Up to 500 kg',   multiplier: 1.0  },
  { type: 'Camionnette',   icon: '🚚', desc: 'Light Truck',  cap: 'Up to 2 tons',   multiplier: 1.1  },
  { type: 'Camion léger',  icon: '🛻', desc: 'Medium Truck', cap: 'Up to 5 tons',   multiplier: 1.25 },
  { type: 'Semi-remorque', icon: '🚛', desc: 'Semi Truck',   cap: 'Up to 20 tons',  multiplier: 1.5  },
];

const URGENCY: { value: Urgency; label: string; desc: string; icon: string; multiplier: number; days: number }[] = [
  { value: 'standard', label: 'Standard', desc: '3–5 day delivery', icon: '📦', multiplier: 1.0,  days: 4 },
  { value: 'priority', label: 'Priority', desc: '2 day delivery',   icon: '⚡', multiplier: 1.35, days: 2 },
  { value: 'express',  label: 'Express',  desc: '1 day delivery',   icon: '🚀', multiplier: 1.75, days: 1 },
];

export default function CalculatorPage() {
  const [fromWilaya, setFromWilaya] = useState(16);
  const [toWilaya,   setToWilaya]   = useState(31);
  const [weight,     setWeight]     = useState(10);
  const [quantity,   setQuantity]   = useState(1);
  const [distanceKm, setDistanceKm] = useState('');
  const [vehicle,    setVehicle]    = useState<VehicleType>('Camionnette');
  const [urgency,    setUrgency]    = useState<Urgency>('standard');
  const [result,     setResult]     = useState<null | {
    base: number; distance: number; weight: number; quantity: number;
    subtotal: number; commission: number; total: number;
    vehicleMultiplier: number; urgencyMultiplier: number; km: number; days: number;
  }>(null);

  function calculate() {
    const veh = VEHICLES.find(v => v.type === vehicle)!;
    const urg = URGENCY.find(u => u.value === urgency)!;
    const dist = distanceKm ? parseFloat(distanceKm) : undefined;

    const base = calculateShipmentPrice(weight, fromWilaya, toWilaya, dist, quantity);
    const multiplied = base.total * veh.multiplier * urg.multiplier;
    const finalSubtotal = +(multiplied / 1.1).toFixed(2);
    const finalCommission = +(multiplied - finalSubtotal).toFixed(2);

    setResult({
      base:              base.breakdown.base,
      distance:          base.breakdown.distance,
      weight:            base.breakdown.weight,
      quantity:          base.breakdown.quantity,
      subtotal:          +finalSubtotal.toFixed(2),
      commission:        +finalCommission.toFixed(2),
      total:             +multiplied.toFixed(2),
      vehicleMultiplier: veh.multiplier,
      urgencyMultiplier: urg.multiplier,
      km:                base.breakdown.km,
      days:              urg.days,
    });
  }

  return (
    <div style={{ minHeight: '100vh', background: '#060E1A', padding: '0 5%' }}>
      {/* Header */}
      <div style={{ maxWidth: '960px', margin: '0 auto', paddingTop: '80px', paddingBottom: '60px' }}>
        <div style={{ textAlign: 'center', marginBottom: '48px' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(249,115,22,0.1)', border: '1px solid rgba(249,115,22,0.25)', borderRadius: '50px', padding: '6px 16px', marginBottom: '20px' }}>
            <span style={{ color: '#F97316', fontSize: '0.85rem', fontFamily: 'Outfit, sans-serif', fontWeight: 600 }}>🧮 Free Tool</span>
          </div>
          <h1 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: 'clamp(2rem,4vw,2.8rem)', color: 'white', marginBottom: '14px' }}>
            Delivery Price <span style={{ background: 'linear-gradient(135deg,#F97316,#FDBA74)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>Calculator</span>
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '1.05rem', maxWidth: '560px', margin: '0 auto' }}>
            Calculate your exact shipping cost across Algeria — based on real distance, weight, quantity, vehicle type &amp; urgency.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '32px' }}>
          {/* ── Form ── */}
          <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '24px', padding: '28px', display: 'flex', flexDirection: 'column', gap: '20px' }}>

            {/* Route */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              {([['From', fromWilaya, setFromWilaya], ['To', toWilaya, setToWilaya]] as const).map(([lbl, val, setter]) => (
                <div key={String(lbl)}>
                  <label style={{ display: 'block', color: 'rgba(255,255,255,0.55)', fontSize: '0.78rem', fontFamily: 'Outfit, sans-serif', fontWeight: 600, marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{lbl} Wilaya</label>
                  <select value={val} onChange={e => (setter as (v: number) => void)(+e.target.value)}
                    style={{ width: '100%', padding: '11px 14px', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '12px', color: 'white', fontFamily: 'Outfit, sans-serif', fontSize: '0.88rem', cursor: 'pointer', outline: 'none' }}>
                    {WILAYAS.map(w => <option key={w.id} value={w.id}>{w.id.toString().padStart(2,'0')} — {w.name_fr}</option>)}
                  </select>
                </div>
              ))}
            </div>

            {/* Weight + Quantity */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={{ display: 'flex', justifyContent: 'space-between', color: 'rgba(255,255,255,0.55)', fontSize: '0.78rem', fontFamily: 'Outfit, sans-serif', fontWeight: 600, marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  <span>Weight</span><span style={{ color: '#F97316' }}>{weight} kg</span>
                </label>
                <input type="range" min={1} max={5000} value={weight} onChange={e => setWeight(+e.target.value)} style={{ width: '100%', accentColor: '#F97316', cursor: 'pointer' }} />
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'rgba(255,255,255,0.3)', fontSize: '0.72rem', marginTop: '2px' }}>
                  <span>1 kg</span><span>5 000 kg</span>
                </div>
              </div>
              <div>
                <label style={{ display: 'block', color: 'rgba(255,255,255,0.55)', fontSize: '0.78rem', fontFamily: 'Outfit, sans-serif', fontWeight: 600, marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Packages</label>
                <input type="number" min={1} max={999} value={quantity} onChange={e => setQuantity(Math.max(1, +e.target.value))}
                  style={{ width: '100%', padding: '11px 14px', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '12px', color: 'white', fontFamily: 'Outfit, sans-serif', fontSize: '0.88rem', outline: 'none' }} />
              </div>
            </div>

            {/* Distance */}
            <div>
              <label style={{ display: 'block', color: 'rgba(255,255,255,0.55)', fontSize: '0.78rem', fontFamily: 'Outfit, sans-serif', fontWeight: 600, marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Delivery Distance (km) — <span style={{ color: 'rgba(255,255,255,0.3)', fontWeight: 400, textTransform: 'none' }}>optional, improves accuracy</span>
              </label>
              <input type="number" min={1} placeholder="e.g. 350" value={distanceKm} onChange={e => setDistanceKm(e.target.value)}
                style={{ width: '100%', padding: '11px 14px', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '12px', color: 'white', fontFamily: 'Outfit, sans-serif', fontSize: '0.88rem', outline: 'none' }} />
            </div>

            {/* Vehicle */}
            <div>
              <label style={{ display: 'block', color: 'rgba(255,255,255,0.55)', fontSize: '0.78rem', fontFamily: 'Outfit, sans-serif', fontWeight: 600, marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Vehicle Type</label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '7px' }}>
                {VEHICLES.map(v => (
                  <button key={v.type} onClick={() => setVehicle(v.type)} style={{
                    display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 14px', borderRadius: '12px', border: `1px solid ${vehicle === v.type ? 'rgba(249,115,22,0.5)' : 'rgba(255,255,255,0.08)'}`,
                    background: vehicle === v.type ? 'rgba(249,115,22,0.12)' : 'rgba(255,255,255,0.03)', cursor: 'pointer', transition: 'all 0.2s', textAlign: 'left',
                  }}>
                    <span style={{ fontSize: '1.3rem' }}>{v.icon}</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ color: vehicle === v.type ? '#F97316' : 'rgba(255,255,255,0.85)', fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: '0.88rem' }}>{v.desc}</div>
                      <div style={{ color: 'rgba(255,255,255,0.35)', fontSize: '0.72rem' }}>{v.cap}</div>
                    </div>
                    <div style={{ color: 'rgba(255,255,255,0.35)', fontSize: '0.72rem', fontFamily: 'Outfit, sans-serif' }}>×{v.multiplier}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Urgency */}
            <div>
              <label style={{ display: 'block', color: 'rgba(255,255,255,0.55)', fontSize: '0.78rem', fontFamily: 'Outfit, sans-serif', fontWeight: 600, marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Urgency</label>
              <div style={{ display: 'flex', gap: '8px' }}>
                {URGENCY.map(u => (
                  <button key={u.value} onClick={() => setUrgency(u.value)} style={{
                    flex: 1, padding: '10px 8px', borderRadius: '12px', border: `1px solid ${urgency === u.value ? 'rgba(249,115,22,0.5)' : 'rgba(255,255,255,0.08)'}`,
                    background: urgency === u.value ? 'rgba(249,115,22,0.12)' : 'rgba(255,255,255,0.03)', cursor: 'pointer', textAlign: 'center',
                  }}>
                    <div style={{ fontSize: '1.2rem', marginBottom: '4px' }}>{u.icon}</div>
                    <div style={{ color: urgency === u.value ? '#F97316' : 'rgba(255,255,255,0.7)', fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: '0.8rem' }}>{u.label}</div>
                    <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.7rem' }}>{u.desc}</div>
                    <div style={{ color: 'rgba(255,255,255,0.25)', fontSize: '0.68rem', marginTop: '2px' }}>×{u.multiplier}</div>
                  </button>
                ))}
              </div>
            </div>

            <button onClick={calculate} className="btn-primary" style={{ width: '100%', justifyContent: 'center', fontSize: '1rem' }}>
              🧮 Calculate Price
            </button>
          </div>

          {/* ── Result ── */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {result ? (
              <>
                <div style={{ background: 'linear-gradient(135deg, rgba(249,115,22,0.12), rgba(249,115,22,0.04))', border: '1px solid rgba(249,115,22,0.3)', borderRadius: '24px', padding: '28px', textAlign: 'center' }}>
                  <div style={{ color: 'rgba(255,255,255,0.5)', fontFamily: 'Outfit, sans-serif', fontSize: '0.85rem', marginBottom: '8px' }}>Estimated Total</div>
                  <div style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: '2.8rem', color: '#F97316', marginBottom: '4px' }}>
                    {result.total.toLocaleString('fr-DZ')}
                  </div>
                  <div style={{ color: 'rgba(255,255,255,0.5)', fontFamily: 'Outfit, sans-serif', fontSize: '1rem' }}>DZD</div>
                  <div style={{ marginTop: '16px', padding: '12px 0', borderTop: '1px solid rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.45)', fontSize: '0.82rem' }}>
                    📅 Est. delivery in <strong style={{ color: 'white' }}>{result.days} day{result.days > 1 ? 's' : ''}</strong>
                    &nbsp;·&nbsp;📏 {result.km.toLocaleString('fr-DZ')} km
                  </div>
                </div>

                <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '18px', padding: '20px' }}>
                  <h3 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '0.95rem', color: 'white', marginBottom: '14px' }}>📋 Price Breakdown</h3>
                  {[
                    { label: 'Base Fare',              value: `${result.base.toLocaleString('fr-DZ')} DZD` },
                    { label: `Distance (${result.km.toLocaleString('fr-DZ')} km × 3.5)`, value: `${result.distance.toLocaleString('fr-DZ')} DZD` },
                    { label: `Weight (${weight} kg × 100)`, value: `${result.weight.toLocaleString('fr-DZ')} DZD` },
                    ...(result.quantity > 0 ? [{ label: `Extra Packages × 80`, value: `${result.quantity.toLocaleString('fr-DZ')} DZD` }] : []),
                    { label: `Vehicle Multiplier`, value: `×${result.vehicleMultiplier}` },
                    { label: `Urgency Multiplier`, value: `×${result.urgencyMultiplier}` },
                    { label: 'Subtotal',               value: `${result.subtotal.toLocaleString('fr-DZ')} DZD` },
                    { label: 'Platform Fee (10%)',      value: `${result.commission.toLocaleString('fr-DZ')} DZD` },
                  ].map(row => (
                    <div key={row.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '7px 0', borderBottom: '1px solid rgba(255,255,255,0.05)', fontSize: '0.83rem' }}>
                      <span style={{ color: 'rgba(255,255,255,0.5)' }}>{row.label}</span>
                      <span style={{ color: 'white', fontFamily: 'Outfit, sans-serif', fontWeight: 600 }}>{row.value}</span>
                    </div>
                  ))}
                </div>

                <Link href="/auth/register" className="btn-primary" style={{ width: '100%', justifyContent: 'center', textAlign: 'center' }}>
                  📦 Book This Shipment
                </Link>
              </>
            ) : (
              <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '24px', padding: '48px', textAlign: 'center', flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '16px' }}>
                <div style={{ fontSize: '4rem' }}>🧮</div>
                <div style={{ color: 'rgba(255,255,255,0.4)', fontFamily: 'Outfit, sans-serif', fontSize: '1rem' }}>Configure your shipment and click Calculate</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', width: '100%', marginTop: '8px' }}>
                  {[
                    { icon: '📍', text: '58 wilayas supported' },
                    { icon: '📏', text: 'Real distance pricing (3.5 DZD/km)' },
                    { icon: '⚖️', text: 'Weight-based pricing (100 DZD/kg)' },
                    { icon: '🚛', text: '5 vehicle types with multipliers' },
                    { icon: '⚡', text: 'Urgency surcharges (standard / priority / express)' },
                  ].map(f => (
                    <div key={f.text} style={{ display: 'flex', alignItems: 'center', gap: '10px', background: 'rgba(255,255,255,0.03)', borderRadius: '10px', padding: '9px 14px', color: 'rgba(255,255,255,0.55)', fontSize: '0.83rem', fontFamily: 'Outfit, sans-serif' }}>
                      <span>{f.icon}</span>{f.text}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
