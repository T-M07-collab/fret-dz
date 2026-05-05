'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { auth } from '@/lib/auth';
import { store } from '@/lib/store';
import { supabase, type Shipment, type Profile } from '@/lib/supabase';
import {
  getPendingShipments, getActiveShipmentsByDriver, getDeliveredShipmentsByDriver,
  acceptShipment as dbAcceptShipment, updateShipmentStatus, updateProfile, notifyStatusUpdate
} from '@/lib/db';

const STATUS_COLORS: Record<string, string> = {
  pending: '#94A3B8', accepted: '#60A5FA', picked_up: '#FDBA74',
  in_transit: '#F97316', near_destination: '#A78BFA', delivered: '#22C55E', cancelled: '#EF4444',
};
const STATUS_LABELS: Record<string, string> = {
  pending: 'Pending', accepted: 'Accepted', picked_up: 'Picked Up',
  in_transit: 'In Transit', near_destination: 'Near Destination', delivered: 'Delivered', cancelled: 'Cancelled',
};
const STATUS_NEXT: Record<string, string> = {
  accepted: 'picked_up', picked_up: 'in_transit', in_transit: 'near_destination',
};
const STATUS_NEXT_LABEL: Record<string, string> = {
  accepted: '✅ Mark Picked Up', picked_up: '🚚 Mark In Transit', in_transit: '📍 Near Destination',
};

type AvailabilityStatus = 'online' | 'busy' | 'offline';
const AVAIL_CONFIG: Record<AvailabilityStatus, { label: string; color: string; bg: string; icon: string }> = {
  online:  { label: 'Online',  color: '#22C55E', bg: 'rgba(34,197,94,0.15)',   icon: '🟢' },
  busy:    { label: 'Busy',    color: '#F97316', bg: 'rgba(249,115,22,0.15)',  icon: '🟠' },
  offline: { label: 'Offline', color: '#94A3B8', bg: 'rgba(148,163,184,0.15)', icon: '⚫' },
};

export default function DriverDashboard() {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [myShipments, setMyShipments] = useState<Shipment[]>([]);
  const [available, setAvailable] = useState<Shipment[]>([]);
  const [completed, setCompleted] = useState<Shipment[]>([]);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [availability, setAvailability] = useState<AvailabilityStatus>('online');

  async function loadData(p: Profile) {
    // Check if this is a demo user
    const { data: { user: authUser } } = await supabase.auth.getUser();
    if (authUser?.email === 'driver@demo.dz') {
      // Return demo data for driver dashboard
      const allShipments = store.getAllShipments();
      const active = allShipments.filter(s => s.driver_id === authUser.id && !['delivered', 'cancelled'].includes(s.status));
      const pending = allShipments.filter(s => s.status === 'pending' && !s.driver_id);
      const done = allShipments.filter(s => s.driver_id === authUser.id && s.status === 'delivered');
      setMyShipments(active as any);
      setAvailable(pending as any);
      setCompleted(done as any);
      setAvailability((p.availability_status as AvailabilityStatus) ?? 'online');
      return;
    }
    
    const [active, pending, done] = await Promise.all([
      getActiveShipmentsByDriver(p.id),
      getPendingShipments(),
      getDeliveredShipmentsByDriver(p.id),
    ]);
    setMyShipments(active);
    setAvailable(pending);
    setCompleted(done);
    setAvailability((p.availability_status as AvailabilityStatus) ?? 'online');
  }

  useEffect(() => {
    let channel: ReturnType<typeof supabase['channel']> | null = null;

    auth.getCurrentUser().then(user => {
      if (!user) return;
      setProfile(user);
      loadData(user);

      // Realtime: new pending shipments appear live
      channel = supabase
        .channel(`driver-shipments:${user.id}`)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'shipments' },
          () => { auth.getCurrentUser().then(u => { if (u) loadData(u); }); }
        );

      channel.subscribe();
    });

    return () => {
      if (channel) {
        supabase.removeChannel(channel);
      }
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function toggleAvailability(status: AvailabilityStatus) {
    if (!profile) return;
    setAvailability(status);
    await updateProfile(profile.id, { availability_status: status });
  }

  async function updateStatus(shipmentId?: number, newStatus?: string) {
    if (shipmentId == null || !newStatus) return;
    setActionLoading(String(shipmentId));
    const shipment = myShipments.find(s => s.id === shipmentId);
    const updated = await updateShipmentStatus(shipmentId, newStatus as Shipment['status']);
    if (updated && shipment) {
      await notifyStatusUpdate(shipment, newStatus as Shipment['status']);
    }
    const u = await auth.getCurrentUser();
    if (u) await loadData(u);
    setActionLoading(null);
  }

  async function acceptShipment(shipmentId?: number) {
    if (!profile || shipmentId == null) return;
    setActionLoading(String(shipmentId));
    await dbAcceptShipment(shipmentId, profile);
    const u = await auth.getCurrentUser();
    if (u) await loadData(u);
    setActionLoading(null);
  }

  const totalEarnings = completed.reduce((a, s) => a + (s.commission ?? 0), 0);
  const monthlyEarnings = completed
    .filter(s => {
      const d = new Date(s.created_at ?? '');
      const now = new Date();
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    })
    .reduce((a, s) => a + (s.commission ?? 0), 0);

  const cfg = AVAIL_CONFIG[availability];

  return (
    <div>
      <div style={{ marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: '1.8rem', marginBottom: '6px' }}>Driver Dashboard</h1>
          <p className="dash-text-sub" style={{ fontSize: '0.92rem' }}>{profile?.full_name} · {profile?.vehicle_type ?? 'Vehicle not set'}</p>
        </div>

        {/* Availability Toggle */}
        <div className="dash-card" style={{ padding: '14px 18px' }}>
          <div className="dash-text-faint" style={{ fontSize: '0.78rem', fontFamily: 'Outfit, sans-serif', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Your Status</div>
          <div style={{ display: 'flex', gap: '8px' }}>
            {(['online', 'busy', 'offline'] as AvailabilityStatus[]).map(s => {
              const c = AVAIL_CONFIG[s];
              return (
                <button key={s} onClick={() => toggleAvailability(s)} style={{
                  padding: '6px 14px', borderRadius: '50px', border: `1px solid ${availability === s ? c.color : 'var(--dash-border)'}`,
                  background: availability === s ? c.bg : 'transparent',
                  color: availability === s ? c.color : 'var(--dash-text-muted)',
                  fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: '0.8rem', cursor: 'pointer', transition: 'all 0.2s',
                }}>
                  {c.icon} {c.label}
                </button>
              );
            })}
          </div>
          <div style={{ marginTop: '8px', fontSize: '0.75rem', color: cfg.color }}>
            {availability === 'online' ? '✓ You are visible and can receive deliveries'
             : availability === 'busy' ? '⚠ New requests paused while on delivery'
             : '✗ You are not visible to companies'}
          </div>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', marginBottom: '28px' }}>
        {[
          { label: 'Active Orders',     value: myShipments.length, icon: '🚚', color: '#F97316' },
          { label: 'Monthly Earnings',  value: `${monthlyEarnings.toLocaleString('fr-DZ')} DZD`, icon: '💰', color: '#22C55E' },
          { label: 'Total Completed',   value: completed.length, icon: '✅', color: '#60A5FA' },
          { label: 'Total Earnings',    value: `${totalEarnings.toLocaleString('fr-DZ')} DZD`, icon: '📈', color: '#A78BFA' },
        ].map(s => (
          <div key={s.label} className="dash-card" style={{ padding: '20px' }}>
            <div style={{ fontSize: '1.8rem', marginBottom: '10px' }}>{s.icon}</div>
            <div style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: '1.4rem', color: s.color }}>{s.value}</div>
            <div className="dash-text-muted" style={{ fontSize: '0.82rem', marginTop: '4px' }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div style={{ display: 'flex', gap: '12px', marginBottom: '28px', flexWrap: 'wrap' }}>
        <Link href="/dashboard/driver/scan" className="btn-primary" style={{ padding: '10px 20px', fontSize: '0.9rem' }}>📷 Scan QR</Link>
        <Link href="/dashboard/driver/history" className="dash-tag" style={{ borderRadius: '50px', padding: '10px 20px', color: 'var(--dash-text)', textDecoration: 'none', fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: '0.9rem', display: 'inline-flex', alignItems: 'center', gap: '8px' }}>📋 History</Link>
        <Link href="/dashboard/chat" style={{ background: 'var(--dash-card-hover)', border: '1px solid var(--dash-border)', borderRadius: '50px', padding: '10px 20px', color: 'var(--dash-text-muted)', textDecoration: 'none', fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: '0.9rem', display: 'inline-flex', alignItems: 'center', gap: '8px' }}>💬 Chat</Link>
      </div>

      {/* Available Deliveries */}
      {availability === 'offline' ? (
        <div className="dash-card" style={{ padding: '32px', textAlign: 'center', marginBottom: '28px' }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '12px' }}>⚫</div>
          <p className="dash-text-muted" style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 600 }}>You are currently Offline</p>
          <p className="dash-text-faint" style={{ fontSize: '0.85rem', marginTop: '6px' }}>Switch to Online to see available deliveries</p>
          <button onClick={() => toggleAvailability('online')} style={{ marginTop: '16px', background: 'var(--dash-card-hover)', border: '1px solid var(--dash-border)', borderRadius: '50px', padding: '10px 24px', color: 'var(--dash-text-muted)', fontFamily: 'Outfit, sans-serif', fontWeight: 600, cursor: 'pointer' }}>
            🟢 Go Online
          </button>
        </div>
      ) : (
        <>
          <h2 className="dash-text" style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '1.1rem', marginBottom: '16px' }}>
            Available Deliveries <span style={{ color: '#F97316', fontSize: '0.85rem', fontWeight: 600 }}>({available.length})</span>
          </h2>
          {available.length === 0 ? (
            <div className="dash-card" style={{ padding: '32px', textAlign: 'center', marginBottom: '28px' }}>
              <div style={{ fontSize: '2rem', marginBottom: '12px' }}>📦</div>
              <p className="dash-text-muted" style={{ fontFamily: 'Outfit, sans-serif' }}>No available deliveries at the moment</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '28px' }}>
              {available.map(s => (
                <div key={s.id} className="dash-card" style={{ padding: '20px 24px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
                    <div>
                      <div style={{ color: '#F97316', fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '0.9rem' }}>{s.tracking_code}</div>
                      <div className="dash-text" style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: '1rem', marginTop: '2px' }}>{s.client_name}</div>
                      <div className="dash-text-faint" style={{ fontSize: '0.82rem', marginTop: '2px' }}>
                        {s.from_wilaya_name ?? '—'} → {s.to_wilaya_name ?? '—'}
                        {s.distance_km ? ` · ${s.distance_km} km` : ''}
                      </div>
                      <div style={{ color: '#22C55E', fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '0.9rem', marginTop: '6px' }}>
                        💰 {(s.commission ?? 0).toLocaleString('fr-DZ')} DZD commission
                      </div>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', alignItems: 'flex-end' }}>
                      <span style={{ background: '#94A3B820', color: '#94A3B8', border: '1px solid #94A3B840', borderRadius: '50px', padding: '4px 12px', fontSize: '0.78rem', fontFamily: 'Outfit, sans-serif', fontWeight: 600 }}>Pending</span>
                      {s.quantity && <span className="dash-text-faint" style={{ fontSize: '0.78rem' }}>📦 {s.quantity} pkg · {s.weight_kg}kg</span>}
                    </div>
                  </div>
                  <div className="dash-text-muted" style={{ fontSize: '0.83rem', marginBottom: '14px' }}>{s.description}</div>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button onClick={() => acceptShipment(s.id)} disabled={actionLoading === String(s.id)} className="btn-primary" style={{ padding: '8px 18px', fontSize: '0.85rem', opacity: actionLoading === String(s.id) ? 0.6 : 1 }}>
                      {actionLoading === String(s.id) ? 'Accepting…' : '✅ Accept'}
                    </button>
                    <button onClick={() => setAvailable(p => p.filter(x => x.id !== s.id))} style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: '50px', padding: '8px 16px', color: '#EF4444', fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer' }}>
                      ❌ Skip
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* Active Deliveries */}
      <h2 className="dash-text" style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '1.1rem', marginBottom: '16px' }}>
        Active Deliveries <span style={{ color: '#F97316', fontSize: '0.85rem', fontWeight: 600 }}>({myShipments.length})</span>
      </h2>
      {myShipments.length === 0 ? (
        <div className="dash-card" style={{ padding: '40px', textAlign: 'center' }}>
          <p className="dash-text-muted" style={{ fontFamily: 'Outfit, sans-serif' }}>No active deliveries right now</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {myShipments.map(s => (
            <div key={s.id} className="dash-card" style={{ padding: '20px 24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
                <div>
                  <div style={{ color: '#F97316', fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '0.9rem' }}>{s.tracking_code}</div>
                  <div className="dash-text" style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: '1rem', marginTop: '2px' }}>{s.client_name}</div>
                  <div className="dash-text-faint" style={{ fontSize: '0.82rem', marginTop: '2px' }}>
                    {s.from_wilaya_name ?? '—'} → {s.to_wilaya_name ?? '—'}
                  </div>
                  {s.estimated_delivery && (
                    <div style={{ color: '#60A5FA', fontSize: '0.8rem', marginTop: '4px' }}>
                      📅 ETA: {new Date(s.estimated_delivery).toLocaleDateString('fr-DZ')}
                    </div>
                  )}
                </div>
                <div style={{ background: `${STATUS_COLORS[s.status]}20`, color: STATUS_COLORS[s.status], border: `1px solid ${STATUS_COLORS[s.status]}40`, borderRadius: '50px', padding: '5px 14px', fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: '0.8rem' }}>
                  {STATUS_LABELS[s.status]}
                </div>
              </div>
              <div className="dash-text-faint" style={{ fontSize: '0.83rem', marginBottom: '14px' }}>{s.description}</div>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                {STATUS_NEXT[s.status] && s.id != null && (
                  <button onClick={() => updateStatus(s.id, STATUS_NEXT[s.status])} disabled={actionLoading === String(s.id)} className="btn-primary" style={{ padding: '9px 18px', fontSize: '0.85rem', opacity: actionLoading === String(s.id) ? 0.6 : 1 }}>
                    {actionLoading === String(s.id) ? 'Updating…' : STATUS_NEXT_LABEL[s.status]}
                  </button>
                )}
                {s.status === 'near_destination' && (
                  <button onClick={() => router.push(`/dashboard/driver/confirm-delivery/${s.id}`)}
                    style={{ padding: '9px 18px', fontSize: '0.85rem', background: 'linear-gradient(135deg,#22C55E,#16A34A)', border: 'none', borderRadius: '50px', color: 'white', cursor: 'pointer', fontFamily: 'Outfit, sans-serif', fontWeight: 700 }}>
                    ✅ Confirm Delivery
                  </button>
                )}
                <Link href={`/track?code=${s.tracking_code}`} className="dash-tag" style={{ borderRadius: '50px', padding: '9px 18px', color: 'var(--dash-text)', textDecoration: 'none', fontFamily: 'Outfit, sans-serif', fontWeight: 500, fontSize: '0.85rem' }}>
                  📍 Track
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
