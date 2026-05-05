// ============================================================
// FRET-DZ Database Layer — All async Supabase CRUD operations
// ============================================================
import { supabase, type Profile, type Shipment, type ShipmentStatus, type Notification, type DriverLocation } from './supabase';
import { generateTrackingCode, WILAYAS } from './store';

// ── Profiles ──────────────────────────────────────────────
export async function getProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();
  if (error) return null;
  return data as Profile;
}

export async function updateProfile(userId: string, data: Partial<Profile>) {
  const { error } = await supabase
    .from('profiles')
    .update(data)
    .eq('id', userId);
  if (error) throw new Error(error.message);
}

export async function getDrivers(): Promise<Profile[]> {
  const { data } = await supabase
    .from('profiles')
    .select('*')
    .eq('role', 'driver');
  return (data ?? []) as Profile[];
}

export async function getAllProfiles(): Promise<Profile[]> {
  const { data } = await supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false });
  return (data ?? []) as Profile[];
}

// ── Shipments ──────────────────────────────────────────────
export async function getAllShipments(): Promise<Shipment[]> {
  const { data } = await supabase
    .from('shipments')
    .select('*')
    .order('created_at', { ascending: false });
  return (data ?? []) as Shipment[];
}

export async function getShipmentsByCompany(companyId: string): Promise<Shipment[]> {
  const { data } = await supabase
    .from('shipments')
    .select('*')
    .eq('company_id', companyId)
    .order('created_at', { ascending: false });
  return (data ?? []) as Shipment[];
}

export async function getPendingShipments(): Promise<Shipment[]> {
  const { data } = await supabase
    .from('shipments')
    .select('*')
    .eq('status', 'pending')
    .is('driver_id', null)
    .order('created_at', { ascending: false });
  return (data ?? []) as Shipment[];
}

export async function getActiveShipmentsByDriver(driverId: string): Promise<Shipment[]> {
  const { data } = await supabase
    .from('shipments')
    .select('*')
    .eq('driver_id', driverId)
    .not('status', 'in', '("delivered","cancelled")')
    .order('created_at', { ascending: false });
  return (data ?? []) as Shipment[];
}

export async function getDeliveredShipmentsByDriver(driverId: string): Promise<Shipment[]> {
  const { data } = await supabase
    .from('shipments')
    .select('*')
    .eq('driver_id', driverId)
    .eq('status', 'delivered')
    .order('delivered_at', { ascending: false });
  return (data ?? []) as Shipment[];
}

export async function getShipmentById(id: number): Promise<Shipment | null> {
  const { data } = await supabase
    .from('shipments')
    .select('*')
    .eq('id', id)
    .single();
  return data as Shipment | null;
}

export async function getShipmentByTracking(code: string): Promise<Shipment | null> {
  const { data } = await supabase
    .from('shipments')
    .select('*')
    .eq('tracking_code', code)
    .single();
  return data as Shipment | null;
}

export async function createShipment(
  data: Omit<Shipment, 'id' | 'created_at' | 'status'>
): Promise<Shipment> {
  // ✅ Resolve wilaya names if not already provided
  const fromWilaya = WILAYAS.find(w => w.id === data.from_wilaya);
  const toWilaya   = WILAYAS.find(w => w.id === data.to_wilaya);

  const payload = {
    ...data,
    tracking_code: data.tracking_code || generateTrackingCode(),
    from_wilaya_name: data.from_wilaya_name ?? fromWilaya?.name_fr ?? null, // ✅ fixed
    to_wilaya_name:   data.to_wilaya_name   ?? toWilaya?.name_fr   ?? null, // ✅ fixed
    status: 'pending' as const,
    created_at: new Date().toISOString(),
  };

  const { data: created, error } = await supabase
    .from('shipments')
    .insert(payload)
    .select()
    .single();

  if (error) throw new Error(error.message);
  return created as Shipment;
}

export async function updateShipmentStatus(
  id: number,
  status: ShipmentStatus,
  extra?: Partial<Shipment>
): Promise<Shipment> {
  const payload = {
    status,
    updated_at: new Date().toISOString(),
    ...(extra ?? {}),
  };
  const { data, error } = await supabase
    .from('shipments')
    .update(payload)
    .eq('id', id)
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data as Shipment;
}

export async function acceptShipment(
  shipmentId: number,
  driver: Profile
): Promise<Shipment> {
  const { data, error } = await supabase
    .from('shipments')
    .update({
      driver_id: driver.id,
      driver_name: driver.full_name,
      status: 'accepted',
      updated_at: new Date().toISOString(),
    })
    .eq('id', shipmentId)
    .is('driver_id', null) // prevent double-accept
    .select()
    .single();
  if (error) throw new Error(error.message);

  const shipment = data as Shipment;
  if (shipment.company_id) {
    await addNotification({
      user_id: shipment.company_id,
      type: 'shipment_accepted',
      message: `✅ Your shipment ${shipment.tracking_code} was accepted by ${driver.full_name}`,
      shipment_id: shipment.id,
    });
  }
  return shipment;
}

export async function confirmDelivery(
  shipmentId: number,
  proof: { photo?: string; signature?: string; qr_confirmed?: boolean },
  companyId?: string,
  trackingCode?: string
): Promise<Shipment> {
  const now = new Date().toISOString();
  const { data, error } = await supabase
    .from('shipments')
    .update({
      status: 'delivered',
      delivered_at: now,
      updated_at: now,
      proof_photo: proof.photo ?? null,
      signature: proof.signature ?? null,
      qr_confirmed: proof.qr_confirmed ?? false,
    })
    .eq('id', shipmentId)
    .select()
    .single();
  if (error) throw new Error(error.message);

  if (companyId) {
    await addNotification({
      user_id: companyId,
      type: 'delivered',
      message: `🎉 Your shipment ${trackingCode ?? ''} has been delivered successfully!`,
      shipment_id: shipmentId,
    });
  }
  return data as Shipment;
}

// ── Notifications ──────────────────────────────────────────
export async function getNotifications(userId: string): Promise<Notification[]> {
  const { data } = await supabase
    .from('notifications')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(50);
  return (data ?? []) as Notification[];
}

export async function addNotification(
  data: Omit<Notification, 'id' | 'read' | 'created_at'>
): Promise<void> {
  await supabase.from('notifications').insert({
    ...data,
    read: false,
    created_at: new Date().toISOString(),
  });
}

export async function markNotificationsRead(userId: string): Promise<void> {
  await supabase
    .from('notifications')
    .update({ read: true })
    .eq('user_id', userId)
    .eq('read', false);
}

export async function notifyDrivers(
  message: string,
  shipmentId?: number
): Promise<void> {
  const drivers = await getDrivers();
  if (drivers.length === 0) return;
  const rows = drivers.map(d => ({
    user_id: d.id,
    type: 'new_order',
    message,
    shipment_id: shipmentId ?? null,
    read: false,
    created_at: new Date().toISOString(),
  }));
  await supabase.from('notifications').insert(rows);
}

export async function notifyStatusUpdate(
  shipment: Shipment,
  newStatus: ShipmentStatus
): Promise<void> {
  const messages: Partial<Record<ShipmentStatus, string>> = {
    picked_up:        `📦 Your shipment ${shipment.tracking_code} has been picked up!`,
    in_transit:       `🚚 Your shipment ${shipment.tracking_code} is now In Transit.`,
    near_destination: `📍 Your shipment ${shipment.tracking_code} is near the destination!`,
  };
  const msg = messages[newStatus];
  if (msg && shipment.company_id) {
    await addNotification({
      user_id: shipment.company_id,
      type: 'status_update',
      message: msg,
      shipment_id: shipment.id,
    });
  }
}

// ── Driver Locations ───────────────────────────────────────
export async function upsertDriverLocation(loc: DriverLocation): Promise<void> {
  await supabase.from('driver_locations').insert({
    driver_id:  loc.driver_id,
    shipment_id: loc.shipment_id ?? null,
    latitude:   loc.latitude,
    longitude:  loc.longitude,
    accuracy:   loc.accuracy ?? null,
    heading:    loc.heading ?? null,
    speed:      loc.speed ?? null,
    timestamp:  new Date().toISOString(),
  });
}

export async function getLatestDriverLocation(
  driverId: string,
  shipmentId?: number
): Promise<DriverLocation | null> {
  let query = supabase
    .from('driver_locations')
    .select('*')
    .eq('driver_id', driverId)
    .order('timestamp', { ascending: false })
    .limit(1);
  if (shipmentId) query = query.eq('shipment_id', shipmentId);
  const { data } = await query;
  return data?.[0] as DriverLocation | null;
}

// ── Ratings & Quotes ───────────────────────────────────────
export async function submitRating(data: {
  shipment_id: number;
  company_id: string;
  driver_id: string;
  score: number;
  comment?: string;
}): Promise<void> {
  const { error } = await supabase.from('ratings').insert(data);
  if (error) throw new Error(error.message);
}

export async function submitQuote(data: {
  name: string;
  company: string;
  email: string;
  phone?: string;
  wilayas?: string;
  message?: string;
}): Promise<void> {
  const { error } = await supabase.from('quotes').insert(data);
  if (error) throw new Error(error.message);
}

export async function getAllQuotes() {
  const { data } = await supabase
    .from('quotes')
    .select('*')
    .order('created_at', { ascending: false });
  return data ?? [];
}