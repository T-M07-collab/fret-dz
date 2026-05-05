'use client';
import { useEffect, useState } from 'react';

type DriverLocation = {
  driver_id: string;
  shipment_id?: string;
  latitude: number;
  longitude: number;
  accuracy?: number;
  heading?: number;
  speed?: number;
  updated_at?: string;
};

type Props = { driverId?: string; shipmentId?: string };

export default function DriverLocationDisplay({ driverId, shipmentId }: Props) {
  const [location, setLocation] = useState<DriverLocation | null>(null);
  const [loading, setLoading]   = useState(true);

  function loadLocation() {
    if (!driverId) { setLoading(false); return; }
    const key  = `fdz_location_${driverId}`;
    const raw  = localStorage.getItem(key);
    if (raw) {
      try {
        const loc = JSON.parse(raw) as DriverLocation;
        if (!shipmentId || loc.shipment_id === shipmentId) setLocation(loc);
      } catch { /* ignore */ }
    }
    setLoading(false);
  }

  useEffect(() => {
    loadLocation();
    const onUpdate = () => loadLocation();
    window.addEventListener('fdz_location_update', onUpdate);
    const timer = setInterval(loadLocation, 5000);
    return () => { window.removeEventListener('fdz_location_update', onUpdate); clearInterval(timer); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [driverId, shipmentId]);

  if (loading) return (
    <div className="dash-text-muted" style={{ padding: '16px', textAlign: 'center' }}>Loading driver location…</div>
  );

  if (!location) return (
    <div className="dash-text-muted" style={{ padding: '16px', textAlign: 'center' }}>📍 No live location yet — driver has not started tracking</div>
  );

  return (
    <div className="dash-card" style={{ padding: '16px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
        <div style={{ fontSize: '1.2rem' }}>🚗</div>
        <div>
          <div className="dash-text" style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: '0.9rem' }}>Driver Location</div>
          <div className="dash-text-faint" style={{ fontSize: '0.75rem' }}>
            Last updated: {location.updated_at ? new Date(location.updated_at).toLocaleTimeString('fr-DZ') : 'just now'}
          </div>
        </div>
        <div style={{ marginLeft: 'auto', width: '8px', height: '8px', borderRadius: '50%', background: '#22C55E', boxShadow: '0 0 8px rgba(34,197,94,0.5)' }} />
      </div>

      <div className="dash-text" style={{ fontSize: '0.85rem', marginBottom: '6px' }}>
        📍 {location.latitude.toFixed(6)}, {location.longitude.toFixed(6)}
      </div>
      {location.accuracy && (
        <div className="dash-text-faint" style={{ fontSize: '0.75rem', marginBottom: '4px' }}>
          Accuracy: ±{Math.round(location.accuracy)}m
        </div>
      )}
      {location.speed && (
        <div className="dash-text-faint" style={{ fontSize: '0.75rem' }}>
          Speed: {Math.round(location.speed * 3.6)} km/h
        </div>
      )}
    </div>
  );
}