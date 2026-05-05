import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// ============================================================
// Types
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
  documents_url?: string[];
  verified: boolean;
  avatar_url?: string;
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
  id?: number;
  tracking_code: string;
  company_id?: string;
  driver_id?: string;
  driver_name?: string;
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
  payment_method?: 'baridimob' | 'cib' | 'ccp' | 'cash';
  estimated_delivery?: string;
  created_at?: string;
  updated_at?: string;
  delivered_at?: string;
  proof_photo?: string;
  signature?: string;
  qr_confirmed?: boolean;
};

export type Notification = {
  id?: number;
  user_id: string;
  type: string;
  message: string;
  shipment_id?: number;
  read: boolean;
  created_at?: string;
};

export type Quote = {
  id?: number;
  name: string;
  company: string;
  email: string;
  phone?: string;
  wilayas?: string;
  message?: string;
  status?: 'pending' | 'contacted' | 'closed';
  created_at?: string;
};

export type Rating = {
  id?: number;
  shipment_id: number;
  company_id: string;
  driver_id: string;
  score: number;
  comment?: string;
  created_at?: string;
};

export type DriverLocation = {
  id?: number;
  driver_id: string;
  shipment_id?: number;
  latitude: number;
  longitude: number;
  accuracy?: number;
  heading?: number;
  speed?: number;
  timestamp?: string;
};
