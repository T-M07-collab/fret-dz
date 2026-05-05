'use client';
import { useEffect, useState } from 'react';
import { auth } from '@/lib/auth';
import { upsertDriverLocation } from '@/lib/db';

type DriverLocation = {
  driver_id: string;
  shipment_id?: number;
  latitude: number;
  longitude: number;
  accuracy?: number;
  heading?: number;
  speed?: number;
};

type Props = {
  shipmentId?: number;
  onLocationUpdate?: (location: DriverLocation) => void;
};

export default function DriverLocationTracker({ shipmentId, onLocationUpdate }: Props) {
  const [isTracking, setIsTracking] = useState(false);
  const [currentLocation, setCurrentLocation] = useState<DriverLocation | null>(null);
  const [error, setError] = useState('');
  const [watchId, setWatchId] = useState<number | null>(null);

  useEffect(() => {
    return () => { if (watchId) navigator.geolocation.clearWatch(watchId); };
  }, [watchId]);

  const startTracking = () => {
    if (!navigator.geolocation) { setError('Geolocation is not supported by this browser'); return; }
    setIsTracking(true); setError('');

    const id = navigator.geolocation.watchPosition(
      async (position) => {
        const user = await auth.getCurrentUser();
        const location: DriverLocation = {
          driver_id: user?.id ?? 'unknown',
          shipment_id: shipmentId,
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
          heading: position.coords.heading ?? undefined,
          speed: position.coords.speed ?? undefined,
        };
        // Save to Supabase
        await upsertDriverLocation(location);
        setCurrentLocation(location);
        onLocationUpdate?.(location);
      },
      (err) => { setError(`Location error: ${err.message}`); setIsTracking(false); },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 30000 }
    );
    setWatchId(id);
  };

  const stopTracking = () => {
    if (watchId) { navigator.geolocation.clearWatch(watchId); setWatchId(null); }
    setIsTracking(false); setCurrentLocation(null);
  };

  return (
    <div style={{ background: 'var(--dash-card)', border: '1px solid var(--dash-border)', borderRadius: '12px', padding: '16px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
        <div className="dash-text" style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: '0.9rem' }}>📍 Location Tracking</div>
        <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: isTracking ? '#22C55E' : '#94A3B8', boxShadow: isTracking ? '0 0 8px rgba(34,197,94,0.5)' : 'none' }} />
      </div>
      {error && <div style={{ color: '#EF4444', fontSize: '0.8rem', marginBottom: '12px', padding: '8px', background: 'rgba(239,68,68,0.1)', borderRadius: '6px' }}>{error}</div>}
      {currentLocation && (
        <div className="dash-text-muted" style={{ fontSize: '0.8rem', marginBottom: '12px' }}>
          📍 {currentLocation.latitude.toFixed(6)}, {currentLocation.longitude.toFixed(6)}
          {currentLocation.accuracy && ` (±${Math.round(currentLocation.accuracy)}m)`}
        </div>
      )}
      <div style={{ display: 'flex', gap: '8px' }}>
        {!isTracking ? (
          <button onClick={startTracking} style={{ background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.3)', borderRadius: '6px', padding: '8px 12px', color: '#22C55E', fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: '0.8rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
            ▶️ Start Tracking
          </button>
        ) : (
          <button onClick={stopTracking} style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: '6px', padding: '8px 12px', color: '#EF4444', fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: '0.8rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
            ⏹️ Stop Tracking
          </button>
        )}
      </div>
    </div>
  );
}