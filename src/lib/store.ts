// ============================================================
// FRET-DZ Local Store — replaces all Supabase calls
// Persists to localStorage; no backend required
// ============================================================

export type Role = 'company' | 'driver' | 'admin';

export type Wilaya = {
  id: number;
  name_fr: string;
  name_ar: string;
  code: string;
};

export type Profile = {
  id: string;
  role: Role;
  full_name: string;
  company_name?: string;
  phone?: string;
  wilaya_id?: number;
  trade_register?: string;
  driver_license?: string;
  vehicle_type?: string;
  verified: boolean;
  avatar_url?: string;
  email: string;
  password: string; // stored plaintext for demo purposes
  availability_status?: 'online' | 'busy' | 'offline';
  created_at?: string;
};

export type ShipmentStatus =
  | 'pending'
  | 'accepted'
  | 'picked_up'
  | 'in_transit'
  | 'near_destination'
  | 'delivered'
  | 'cancelled';

export type Shipment = {
  id: string;
  tracking_code: string;
  company_id: string;
  driver_id?: string;
  from_wilaya?: number;
  to_wilaya?: number;
  from_wilaya_name?: string;
  to_wilaya_name?: string;
  pickup_address?: string;
  delivery_address?: string;
  pickup_lat?: number;
  pickup_lng?: number;
  delivery_lat?: number;
  delivery_lng?: number;
  status: ShipmentStatus;
  client_name: string;
  description: string;
  quantity?: number;
  weight_kg?: number;
  distance_km?: number;
  price?: number;
  commission?: number;
  payment_status?: 'unpaid' | 'paid' | 'refunded';
  payment_method?: string;
  estimated_delivery?: string;
  created_at: string;
  updated_at?: string;
  // Delivery proof
  delivered_at?: string;
  proof_photo?: string;   // base64
  signature?: string;     // base64
  qr_confirmed?: boolean;
  driver_name?: string;
};

export type Notification = {
  id: string;
  user_id: string;
  type: string;
  message: string;
  shipment_id?: string;
  read: boolean;
  created_at: string;
};

// ============================================================
// All 58 Algerian wilayas
// ============================================================
export const WILAYAS: Wilaya[] = [
  { id: 1,  name_fr: 'Adrar',              name_ar: 'أدرار',          code: 'ADR' },
  { id: 2,  name_fr: 'Chlef',              name_ar: 'الشلف',          code: 'CHE' },
  { id: 3,  name_fr: 'Laghouat',           name_ar: 'الأغواط',        code: 'LAG' },
  { id: 4,  name_fr: 'Oum El Bouaghi',     name_ar: 'أم البواقي',     code: 'OEB' },
  { id: 5,  name_fr: 'Batna',              name_ar: 'باتنة',          code: 'BAT' },
  { id: 6,  name_fr: 'Béjaïa',             name_ar: 'بجاية',          code: 'BEJ' },
  { id: 7,  name_fr: 'Biskra',             name_ar: 'بسكرة',          code: 'BIS' },
  { id: 8,  name_fr: 'Béchar',             name_ar: 'بشار',           code: 'BEC' },
  { id: 9,  name_fr: 'Blida',              name_ar: 'البليدة',        code: 'BLI' },
  { id: 10, name_fr: 'Bouira',             name_ar: 'البويرة',        code: 'BOU' },
  { id: 11, name_fr: 'Tamanrasset',        name_ar: 'تمنراست',        code: 'TAM' },
  { id: 12, name_fr: 'Tébessa',            name_ar: 'تبسة',           code: 'TEB' },
  { id: 13, name_fr: 'Tlemcen',            name_ar: 'تلمسان',         code: 'TLE' },
  { id: 14, name_fr: 'Tiaret',             name_ar: 'تيارت',          code: 'TIA' },
  { id: 15, name_fr: 'Tizi Ouzou',         name_ar: 'تيزي وزو',       code: 'TIZ' },
  { id: 16, name_fr: 'Alger',              name_ar: 'الجزائر',        code: 'ALG' },
  { id: 17, name_fr: 'Djelfa',             name_ar: 'الجلفة',         code: 'DJE' },
  { id: 18, name_fr: 'Jijel',              name_ar: 'جيجل',           code: 'JIJ' },
  { id: 19, name_fr: 'Sétif',              name_ar: 'سطيف',           code: 'SET' },
  { id: 20, name_fr: 'Saïda',              name_ar: 'سعيدة',          code: 'SAI' },
  { id: 21, name_fr: 'Skikda',             name_ar: 'سكيكدة',         code: 'SKI' },
  { id: 22, name_fr: 'Sidi Bel Abbès',     name_ar: 'سيدي بلعباس',   code: 'SBA' },
  { id: 23, name_fr: 'Annaba',             name_ar: 'عنابة',          code: 'ANN' },
  { id: 24, name_fr: 'Guelma',             name_ar: 'قالمة',          code: 'GUE' },
  { id: 25, name_fr: 'Constantine',        name_ar: 'قسنطينة',        code: 'CON' },
  { id: 26, name_fr: 'Médéa',              name_ar: 'المدية',         code: 'MED' },
  { id: 27, name_fr: 'Mostaganem',         name_ar: 'مستغانم',        code: 'MOS' },
  { id: 28, name_fr: "M'Sila",             name_ar: 'المسيلة',        code: 'MSI' },
  { id: 29, name_fr: 'Mascara',            name_ar: 'معسكر',          code: 'MAS' },
  { id: 30, name_fr: 'Ouargla',            name_ar: 'ورقلة',          code: 'OUA' },
  { id: 31, name_fr: 'Oran',               name_ar: 'وهران',          code: 'ORA' },
  { id: 32, name_fr: 'El Bayadh',          name_ar: 'البيض',          code: 'ELB' },
  { id: 33, name_fr: 'Illizi',             name_ar: 'إليزي',          code: 'ILL' },
  { id: 34, name_fr: 'Bordj Bou Arréridj', name_ar: 'برج بوعريريج',   code: 'BBA' },
  { id: 35, name_fr: 'Boumerdès',          name_ar: 'بومرداس',        code: 'BMD' },
  { id: 36, name_fr: 'El Tarf',            name_ar: 'الطارف',         code: 'ELT' },
  { id: 37, name_fr: 'Tindouf',            name_ar: 'تندوف',          code: 'TIN' },
  { id: 38, name_fr: 'Tissemsilt',         name_ar: 'تيسمسيلت',       code: 'TIS' },
  { id: 39, name_fr: 'El Oued',            name_ar: 'الوادي',         code: 'ELO' },
  { id: 40, name_fr: 'Khenchela',          name_ar: 'خنشلة',          code: 'KHE' },
  { id: 41, name_fr: 'Souk Ahras',         name_ar: 'سوق أهراس',      code: 'SOA' },
  { id: 42, name_fr: 'Tipaza',             name_ar: 'تيبازة',         code: 'TIP' },
  { id: 43, name_fr: 'Mila',               name_ar: 'ميلة',           code: 'MIL' },
  { id: 44, name_fr: 'Aïn Defla',          name_ar: 'عين الدفلى',     code: 'ADE' },
  { id: 45, name_fr: 'Naâma',              name_ar: 'النعامة',        code: 'NAA' },
  { id: 46, name_fr: 'Aïn Témouchent',     name_ar: 'عين تموشنت',     code: 'ATE' },
  { id: 47, name_fr: 'Ghardaïa',           name_ar: 'غرداية',         code: 'GHA' },
  { id: 48, name_fr: 'Relizane',           name_ar: 'غليزان',         code: 'REL' },
  { id: 49, name_fr: 'Timimoun',           name_ar: 'تيميمون',        code: 'TIM' },
  { id: 50, name_fr: 'Bordj Badji Mokhtar',name_ar: 'برج باجي مختار', code: 'BBM' },
  { id: 51, name_fr: 'Ouled Djellal',      name_ar: 'أولاد جلال',     code: 'ODJ' },
  { id: 52, name_fr: 'Béni Abbès',         name_ar: 'بني عباس',       code: 'BAB' },
  { id: 53, name_fr: 'In Salah',           name_ar: 'عين صالح',       code: 'INS' },
  { id: 54, name_fr: 'In Guezzam',         name_ar: 'عين قزام',       code: 'ING' },
  { id: 55, name_fr: 'Touggourt',          name_ar: 'تقرت',           code: 'TOU' },
  { id: 56, name_fr: 'Djanet',             name_ar: 'جانت',           code: 'DJA' },
  { id: 57, name_fr: "El M'Ghair",         name_ar: 'المغير',         code: 'EMG' },
  { id: 58, name_fr: 'El Menia',           name_ar: 'المنيعة',        code: 'EMN' },
];

// ============================================================
// Price calculator
// Pricing model:
//   Base fare:        500 DZD
//   Distance:         3.5 DZD/km  (fallback: 50 DZD × wilaya gap)
//   Weight:           100 DZD/kg
//   Extra packages:   80 DZD each (above first)
//   Minimum total:    1 200 DZD before commission
//   Platform commission: 10%
// ============================================================
export function calculateShipmentPrice(
  weightKg: number,
  fromId: number,
  toId: number,
  distanceKm?: number,
  quantity?: number,
) {
  const BASE         = 500;
  const PER_KM       = 3.5;
  const PER_KG       = 100;
  const PER_EXTRA_PKG = 80;
  const MINIMUM      = 1200;

  // Distance component — prefer real km, fall back to wilaya gap estimate
  const estimatedKm  = Math.abs(fromId - toId) * 15 + 80;  // rough km estimate
  const km           = distanceKm ?? estimatedKm;
  const distanceCost = +(km * PER_KM).toFixed(2);

  // Weight component
  const weightCost   = +(weightKg * PER_KG).toFixed(2);

  // Quantity surcharge (extra packages beyond the first)
  const qty          = Math.max(1, quantity ?? 1);
  const qtyCost      = qty > 1 ? (qty - 1) * PER_EXTRA_PKG : 0;

  const subtotalRaw  = BASE + distanceCost + weightCost + qtyCost;
  const subtotal     = +Math.max(subtotalRaw, MINIMUM).toFixed(2);
  const commission   = +(subtotal * 0.10).toFixed(2);
  const total        = +(subtotal + commission).toFixed(2);

  return {
    subtotal,
    commission,
    total,
    breakdown: {
      base:     BASE,
      distance: distanceCost,
      weight:   weightCost,
      quantity: qtyCost,
      km,
    },
  };
}

// ============================================================
// Delivery time estimator
// ============================================================
export function calculateDeliveryTime(
  fromId: number,
  toId: number,
  distanceKm?: number,
): { days: string; label: string; icon: string } {
  const km = distanceKm ?? (Math.abs(fromId - toId) * 15 + 80);

  if (km < 100)  return { days: '1',   label: 'Same / Next Day',     icon: '⚡' };
  if (km < 300)  return { days: '1–2', label: '1–2 Business Days',   icon: '🚚' };
  if (km < 600)  return { days: '2–3', label: '2–3 Business Days',   icon: '🚚' };
  if (km < 1000) return { days: '3–4', label: '3–4 Business Days',   icon: '📦' };
  return           { days: '4–5', label: '4–5 Business Days',   icon: '🗺️' };
}


export function generateTrackingCode(): string {
  const year = new Date().getFullYear();
  const random = Math.floor(100000 + Math.random() * 900000);
  return `FDZ-${year}-${random}`;
}

function uuid(): string {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

// ============================================================
// Storage keys
// ============================================================
const KEYS = {
  users: 'fdz_users',
  shipments: 'fdz_shipments',
  notifications: 'fdz_notifications',
  seeded: 'fdz_seeded',
};

// ============================================================
// Raw getters / setters
// ============================================================
function getUsers(): Profile[] {
  if (typeof window === 'undefined') return [];
  try { return JSON.parse(localStorage.getItem(KEYS.users) ?? '[]'); } catch { return []; }
}
function saveUsers(u: Profile[]) {
  localStorage.setItem(KEYS.users, JSON.stringify(u));
}

function getShipmentsRaw(): Shipment[] {
  if (typeof window === 'undefined') return [];
  try { return JSON.parse(localStorage.getItem(KEYS.shipments) ?? '[]'); } catch { return []; }
}
function saveShipments(s: Shipment[]) {
  localStorage.setItem(KEYS.shipments, JSON.stringify(s));
  // Notify other components via custom event
  window.dispatchEvent(new Event('fdz_store_update'));
}

function getNotificationsRaw(): Notification[] {
  if (typeof window === 'undefined') return [];
  try { return JSON.parse(localStorage.getItem(KEYS.notifications) ?? '[]'); } catch { return []; }
}
function saveNotifications(n: Notification[]) {
  localStorage.setItem(KEYS.notifications, JSON.stringify(n));
  window.dispatchEvent(new Event('fdz_store_update'));
}

// ============================================================
// Seed demo data
// ============================================================
export function seedIfNeeded() {
  if (typeof window === 'undefined') return;
  if (localStorage.getItem(KEYS.seeded)) return;

  const now = new Date().toISOString();
  const companyId = 'demo-company-001';
  const driverId  = 'demo-driver-001';
  const adminId   = 'demo-admin-001';

  const users: Profile[] = [
    {
      id: companyId,
      role: 'company',
      full_name: 'Karim Logistics',
      company_name: 'Karim Logistics SARL',
      email: 'company@demo.dz',
      password: 'demo1234',
      phone: '0555123456',
      verified: true,
      wilaya_id: 16,
      trade_register: 'RC-16-123456',
      created_at: now,
    },
    {
      id: driverId,
      role: 'driver',
      full_name: 'Youcef Benali',
      email: 'driver@demo.dz',
      password: 'demo1234',
      phone: '0661234567',
      verified: true,
      wilaya_id: 16,
      vehicle_type: 'Camionnette',
      driver_license: 'DL-16-789012',
      availability_status: 'online',
      created_at: now,
    },
    {
      id: adminId,
      role: 'admin',
      full_name: 'Admin FRET-DZ',
      email: 'admin@demo.dz',
      password: 'demo1234',
      phone: '0700000000',
      verified: true,
      created_at: now,
    },
  ];

  const pastDate = (daysAgo: number) =>
    new Date(Date.now() - daysAgo * 86400000).toISOString();

  const shipments: Shipment[] = [
    {
      id: uuid(),
      tracking_code: 'FDZ-2026-100001',
      company_id: companyId,
      driver_id: driverId,
      driver_name: 'Youcef Benali',
      from_wilaya: 16, from_wilaya_name: 'Alger',
      to_wilaya: 31,   to_wilaya_name: 'Oran',
      pickup_address: '12 Rue Didouche Mourad, Alger',
      delivery_address: '5 Bd Millénium, Oran',
      pickup_lat: 36.7538, pickup_lng: 3.0588,
      delivery_lat: 35.6911, delivery_lng: -0.6417,
      status: 'delivered',
      client_name: 'Karim Logistics SARL',
      description: 'Electronic components — 3 boxes',
      quantity: 3, weight_kg: 12, distance_km: 350,
      price: 3080, commission: 280,
      payment_method: 'baridimob', payment_status: 'paid',
      estimated_delivery: pastDate(1).split('T')[0],
      created_at: pastDate(5),
      updated_at: pastDate(1),
      delivered_at: pastDate(1),
      qr_confirmed: true,
    },
    {
      id: uuid(),
      tracking_code: 'FDZ-2026-100002',
      company_id: companyId,
      driver_id: driverId,
      driver_name: 'Youcef Benali',
      from_wilaya: 16, from_wilaya_name: 'Alger',
      to_wilaya: 25,   to_wilaya_name: 'Constantine',
      pickup_address: 'Zone Industrielle, Rouiba',
      delivery_address: 'Cité Daksi, Constantine',
      pickup_lat: 36.7538, pickup_lng: 3.2,
      delivery_lat: 36.3650, delivery_lng: 6.6147,
      status: 'in_transit',
      client_name: 'Karim Logistics SARL',
      description: 'Textile goods — 6 bales',
      quantity: 6, weight_kg: 45, distance_km: 430,
      price: 7260, commission: 660,
      payment_method: 'cib', payment_status: 'unpaid',
      estimated_delivery: new Date(Date.now() + 2 * 86400000).toISOString().split('T')[0],
      created_at: pastDate(2),
      updated_at: pastDate(0),
    },
    {
      id: uuid(),
      tracking_code: 'FDZ-2026-100003',
      company_id: companyId,
      from_wilaya: 16, from_wilaya_name: 'Alger',
      to_wilaya: 19,   to_wilaya_name: 'Sétif',
      pickup_address: 'El Harrach, Alger',
      delivery_address: 'Sétif Centre',
      pickup_lat: 36.72, pickup_lng: 3.13,
      delivery_lat: 36.1898, delivery_lng: 5.4108,
      status: 'pending',
      client_name: 'Karim Logistics SARL',
      description: 'Food products — 2 pallets',
      quantity: 2, weight_kg: 80, distance_km: 300,
      price: 11880, commission: 1080,
      payment_method: 'cash', payment_status: 'unpaid',
      estimated_delivery: new Date(Date.now() + 3 * 86400000).toISOString().split('T')[0],
      created_at: pastDate(0),
    },
    {
      id: uuid(),
      tracking_code: 'FDZ-2026-DEMO04',
      company_id: companyId,
      driver_id: driverId,
      driver_name: 'Youcef Benali',
      from_wilaya: 16, from_wilaya_name: 'Alger',
      to_wilaya: 35,   to_wilaya_name: 'Boumerdès',
      pickup_address: '45 Bd Ernesto Che Guevara, Alger',
      delivery_address: '10 Rue Ali Khodja, Boumerdès',
      pickup_lat: 36.7538, pickup_lng: 3.0588,
      delivery_lat: 36.7623, delivery_lng: 3.4869,
      status: 'picked_up',
      client_name: 'Karim Logistics SARL',
      description: 'Office supplies — 5 boxes',
      quantity: 5, weight_kg: 25, distance_km: 40,
      price: 3080, commission: 280,
      payment_method: 'baridimob', payment_status: 'paid',
      estimated_delivery: new Date(Date.now() + 1 * 86400000).toISOString().split('T')[0],
      created_at: pastDate(0),
      updated_at: pastDate(0),
    },
    {
      id: uuid(),
      tracking_code: 'FDZ-2026-DEMO05',
      company_id: companyId,
      driver_id: driverId,
      driver_name: 'Youcef Benali',
      from_wilaya: 16, from_wilaya_name: 'Alger',
      to_wilaya: 23,   to_wilaya_name: 'Annaba',
      pickup_address: 'Zone Industrielle Rocade Sud, Alger',
      delivery_address: '88 Rue Didouche Mourad, Annaba',
      pickup_lat: 36.6, pickup_lng: 3.2,
      delivery_lat: 36.9047, delivery_lng: 7.7591,
      status: 'in_transit',
      client_name: 'Karim Logistics SARL',
      description: 'Machinery parts — 3 crates',
      quantity: 3, weight_kg: 150, distance_km: 560,
      price: 8350, commission: 760,
      payment_method: 'cib', payment_status: 'paid',
      estimated_delivery: new Date(Date.now() + 2 * 86400000).toISOString().split('T')[0],
      created_at: pastDate(3),
      updated_at: pastDate(1),
    },
    {
      id: uuid(),
      tracking_code: 'FDZ-2026-DEMO06',
      company_id: companyId,
      driver_id: driverId,
      driver_name: 'Youcef Benali',
      from_wilaya: 16, from_wilaya_name: 'Alger',
      to_wilaya: 31,   to_wilaya_name: 'Oran',
      pickup_address: 'Port d\'Alger, Alger',
      delivery_address: 'Cité Senia, Oran',
      pickup_lat: 36.7538, pickup_lng: 3.0588,
      delivery_lat: 35.7386, delivery_lng: -0.6387,
      status: 'near_destination',
      client_name: 'Karim Logistics SARL',
      description: 'Textile stock — 10 bales',
      quantity: 10, weight_kg: 200, distance_km: 450,
      price: 11650, commission: 1060,
      payment_method: 'ccp', payment_status: 'paid',
      estimated_delivery: new Date(Date.now() + 0.5 * 86400000).toISOString().split('T')[0],
      created_at: pastDate(4),
      updated_at: pastDate(0.5),
    },
  ];

  saveUsers(users);
  saveShipments(shipments);
  saveNotifications([]);
  localStorage.setItem(KEYS.seeded, '1');
}

// ============================================================
// User / Auth helpers
// ============================================================
export const store = {
  // --- Users ---
  getUserByEmail(email: string): Profile | undefined {
    return getUsers().find(u => u.email.toLowerCase() === email.toLowerCase());
  },
  getUserById(id: string): Profile | undefined {
    return getUsers().find(u => u.id === id);
  },
  createUser(data: Omit<Profile, 'id' | 'created_at'>): Profile {
    const users = getUsers();
    const existing = users.find(u => u.email.toLowerCase() === data.email.toLowerCase());
    if (existing) throw new Error('Email already registered');
    const user: Profile = { ...data, id: uuid(), created_at: new Date().toISOString() };
    saveUsers([...users, user]);
    return user;
  },
  updateUser(id: string, data: Partial<Profile>) {
    const users = getUsers().map(u => u.id === id ? { ...u, ...data } : u);
    saveUsers(users);
  },
  getDrivers(): Profile[] {
    return getUsers().filter(u => u.role === 'driver');
  },

  // --- Shipments ---
  getAllShipments(): Shipment[] {
    seedIfNeeded(); // Ensure demo data is loaded
    return getShipmentsRaw().sort((a, b) =>
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  },
  getShipmentsByCompany(companyId: string): Shipment[] {
    return getShipmentsRaw()
      .filter(s => s.company_id === companyId)
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  },
  getPendingShipments(): Shipment[] {
    return getShipmentsRaw()
      .filter(s => s.status === 'pending' && !s.driver_id)
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  },
  getActiveShipmentsByDriver(driverId: string): Shipment[] {
    return getShipmentsRaw()
      .filter(s => s.driver_id === driverId && !['delivered', 'cancelled'].includes(s.status))
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  },
  getDeliveredShipmentsByDriver(driverId: string): Shipment[] {
    return getShipmentsRaw()
      .filter(s => s.driver_id === driverId && s.status === 'delivered')
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  },
  getShipmentById(id: string): Shipment | undefined {
    seedIfNeeded(); // Ensure demo data is loaded
    return getShipmentsRaw().find(s => s.id === id);
  },
  getShipmentByTracking(code: string): Shipment | undefined {
    seedIfNeeded(); // Ensure demo data is loaded
    return getShipmentsRaw().find(s => s.tracking_code === code);
  },

  createShipment(data: Omit<Shipment, 'id' | 'created_at' | 'status'>): Shipment {
    const shipment: Shipment = {
      ...data,
      id: uuid(),
      status: 'pending',
      created_at: new Date().toISOString(),
    };
    saveShipments([...getShipmentsRaw(), shipment]);
    return shipment;
  },

  updateShipmentStatus(
    id: string,
    status: ShipmentStatus,
    extra?: Partial<Shipment>
  ): Shipment | undefined {
    const shipments = getShipmentsRaw();
    const idx = shipments.findIndex(s => s.id === id);
    if (idx === -1) return undefined;
    shipments[idx] = {
      ...shipments[idx],
      status,
      updated_at: new Date().toISOString(),
      ...(extra ?? {}),
    };
    saveShipments(shipments);
    return shipments[idx];
  },

  acceptShipment(shipmentId: string, driver: Profile): Shipment | undefined {
    const shipments = getShipmentsRaw();
    const idx = shipments.findIndex(s => s.id === shipmentId);
    if (idx === -1 || shipments[idx].driver_id) return undefined;
    shipments[idx] = {
      ...shipments[idx],
      driver_id: driver.id,
      driver_name: driver.full_name,
      status: 'accepted',
      updated_at: new Date().toISOString(),
    };
    saveShipments(shipments);

    // Notify company
    this.addNotification({
      user_id: shipments[idx].company_id,
      type: 'shipment_accepted',
      message: `✅ Your shipment ${shipments[idx].tracking_code} was accepted by ${driver.full_name}`,
      shipment_id: shipmentId,
    });
    return shipments[idx];
  },

  confirmDelivery(
    shipmentId: string,
    proof: { photo?: string; signature?: string; qr_confirmed?: boolean }
  ): Shipment | undefined {
    const shipments = getShipmentsRaw();
    const idx = shipments.findIndex(s => s.id === shipmentId);
    if (idx === -1) return undefined;
    shipments[idx] = {
      ...shipments[idx],
      status: 'delivered',
      delivered_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      proof_photo: proof.photo,
      signature: proof.signature,
      qr_confirmed: proof.qr_confirmed ?? false,
    };
    saveShipments(shipments);

    // Notify company
    this.addNotification({
      user_id: shipments[idx].company_id,
      type: 'delivered',
      message: `🎉 Your shipment ${shipments[idx].tracking_code} has been delivered successfully!`,
      shipment_id: shipmentId,
    });
    return shipments[idx];
  },

  // --- Notifications ---
  getNotifications(userId: string): Notification[] {
    return getNotificationsRaw()
      .filter(n => n.user_id === userId)
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  },

  addNotification(data: Omit<Notification, 'id' | 'read' | 'created_at'>) {
    const n: Notification = {
      ...data,
      id: uuid(),
      read: false,
      created_at: new Date().toISOString(),
    };
    saveNotifications([...getNotificationsRaw(), n]);
    return n;
  },

  markNotificationsRead(userId: string) {
    const updated = getNotificationsRaw().map(n =>
      n.user_id === userId ? { ...n, read: true } : n
    );
    saveNotifications(updated);
  },

  notifyDrivers(message: string, shipmentId?: string) {
    const drivers = this.getDrivers();
    const notifications = getNotificationsRaw();
    const newOnes = drivers.map(d => ({
      id: uuid(),
      user_id: d.id,
      type: 'new_order',
      message,
      shipment_id: shipmentId,
      read: false,
      created_at: new Date().toISOString(),
    }));
    saveNotifications([...notifications, ...newOnes]);
  },

  // Status notification helper
  notifyStatusUpdate(shipment: Shipment, newStatus: ShipmentStatus) {
    const messages: Partial<Record<ShipmentStatus, string>> = {
      picked_up: `📦 Your shipment ${shipment.tracking_code} has been picked up!`,
      in_transit: `🚚 Your shipment ${shipment.tracking_code} is now In Transit.`,
      near_destination: `📍 Your shipment ${shipment.tracking_code} is near the destination — expect delivery soon!`,
    };
    const msg = messages[newStatus];
    if (msg) {
      this.addNotification({
        user_id: shipment.company_id,
        type: 'status_update',
        message: msg,
        shipment_id: shipment.id,
      });
    }
  },
};
