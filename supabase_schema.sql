-- ============================================================
-- Fret-DZ Supabase Database Schema — Full Platform
-- Run this in: Supabase Dashboard > SQL Editor
-- ============================================================

-- ============================================================
-- WILAYAS (58 Official Algerian Wilayas)
-- ============================================================
create table if not exists wilayas (
  id int primary key,
  name_fr text not null,
  name_ar text not null,
  code text not null unique
);

insert into wilayas (id, name_fr, name_ar, code) values
(1, 'Adrar', 'أدرار', 'ADR'),
(2, 'Chlef', 'الشلف', 'CHE'),
(3, 'Laghouat', 'الأغواط', 'LAG'),
(4, 'Oum El Bouaghi', 'أم البواقي', 'OEB'),
(5, 'Batna', 'باتنة', 'BAT'),
(6, 'Béjaïa', 'بجاية', 'BEJ'),
(7, 'Biskra', 'بسكرة', 'BIS'),
(8, 'Béchar', 'بشار', 'BEC'),
(9, 'Blida', 'البليدة', 'BLI'),
(10, 'Bouira', 'البويرة', 'BOU'),
(11, 'Tamanrasset', 'تمنراست', 'TAM'),
(12, 'Tébessa', 'تبسة', 'TEB'),
(13, 'Tlemcen', 'تلمسان', 'TLE'),
(14, 'Tiaret', 'تيارت', 'TIA'),
(15, 'Tizi Ouzou', 'تيزي وزو', 'TIZ'),
(16, 'Alger', 'الجزائر', 'ALG'),
(17, 'Djelfa', 'الجلفة', 'DJE'),
(18, 'Jijel', 'جيجل', 'JIJ'),
(19, 'Sétif', 'سطيف', 'SET'),
(20, 'Saïda', 'سعيدة', 'SAI'),
(21, 'Skikda', 'سكيكدة', 'SKI'),
(22, 'Sidi Bel Abbès', 'سيدي بلعباس', 'SBA'),
(23, 'Annaba', 'عنابة', 'ANN'),
(24, 'Guelma', 'قالمة', 'GUE'),
(25, 'Constantine', 'قسنطينة', 'CON'),
(26, 'Médéa', 'المدية', 'MED'),
(27, 'Mostaganem', 'مستغانم', 'MOS'),
(28, 'M''Sila', 'المسيلة', 'MSI'),
(29, 'Mascara', 'معسكر', 'MAS'),
(30, 'Ouargla', 'ورقلة', 'OUA'),
(31, 'Oran', 'وهران', 'ORA'),
(32, 'El Bayadh', 'البيض', 'ELB'),
(33, 'Illizi', 'إليزي', 'ILL'),
(34, 'Bordj Bou Arréridj', 'برج بوعريريج', 'BBA'),
(35, 'Boumerdès', 'بومرداس', 'BMD'),
(36, 'El Tarf', 'الطارف', 'ELT'),
(37, 'Tindouf', 'تندوف', 'TIN'),
(38, 'Tissemsilt', 'تيسمسيلت', 'TIS'),
(39, 'El Oued', 'الوادي', 'ELO'),
(40, 'Khenchela', 'خنشلة', 'KHE'),
(41, 'Souk Ahras', 'سوق أهراس', 'SOA'),
(42, 'Tipaza', 'تيبازة', 'TIP'),
(43, 'Mila', 'ميلة', 'MIL'),
(44, 'Aïn Defla', 'عين الدفلى', 'ADE'),
(45, 'Naâma', 'النعامة', 'NAA'),
(46, 'Aïn Témouchent', 'عين تموشنت', 'ATE'),
(47, 'Ghardaïa', 'غرداية', 'GHA'),
(48, 'Relizane', 'غليزان', 'REL'),
(49, 'Timimoun', 'تيميمون', 'TIM'),
(50, 'Bordj Badji Mokhtar', 'برج باجي مختار', 'BBM'),
(51, 'Ouled Djellal', 'أولاد جلال', 'ODJ'),
(52, 'Béni Abbès', 'بني عباس', 'BAB'),
(53, 'In Salah', 'عين صالح', 'INS'),
(54, 'In Guezzam', 'عين قزام', 'ING'),
(55, 'Touggourt', 'تقرت', 'TOU'),
(56, 'Djanet', 'جانت', 'DJA'),
(57, 'El M''Ghair', 'المغير', 'EMG'),
(58, 'El Menia', 'المنيعة', 'EMN')
on conflict (id) do nothing;

-- ============================================================
-- PROFILES (extends Supabase Auth users)
-- ============================================================
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'company' check (role in ('company', 'driver', 'admin')),
  full_name text not null,
  company_name text,
  phone text,
  wilaya_id int references wilayas(id),
  trade_register text,
  driver_license text,
  vehicle_type text,
  documents_url text[],
  verified boolean default false,
  avatar_url text,
  created_at timestamptz default now()
);

alter table profiles enable row level security;

create policy "Users can view own profile"
  on profiles for select using (auth.uid() = id);

create policy "Users can update own profile"
  on profiles for update using (auth.uid() = id);

create policy "Admins can view all profiles"
  on profiles for select
  using (
    exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'admin')
  );

-- Auto-create profile on user signup
create or replace function handle_new_user()
returns trigger as $$
begin
  insert into profiles (id, full_name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    coalesce(new.raw_user_meta_data->>'role', 'company')
  );
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure handle_new_user();

-- ============================================================
-- SHIPMENTS (Extended)
-- ============================================================
drop table if exists shipments cascade;
create table shipments (
  id bigint generated always as identity primary key,
  tracking_code text not null unique,
  company_id uuid references profiles(id),
  driver_id uuid references profiles(id),
  from_wilaya int references wilayas(id),
  to_wilaya int references wilayas(id),
  pickup_address text,
  delivery_address text,
  pickup_lat double precision,
  pickup_lng double precision,
  delivery_lat double precision,
  delivery_lng double precision,
  status text not null default 'pending'
    check (status in ('pending', 'accepted', 'picked_up', 'in_transit', 'near_destination', 'delivered', 'cancelled')),
  client_name text not null,
  description text not null,
  weight_kg numeric(8,2),
  price numeric(10,2),
  commission numeric(10,2),
  payment_status text not null default 'unpaid' check (payment_status in ('unpaid', 'paid', 'refunded')),
  payment_method text check (payment_method in ('baridimob', 'cib', 'ccp', 'cash')),
  qr_code text,
  estimated_delivery date,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table shipments enable row level security;

create policy "Companies see own shipments"
  on shipments for select
  using (auth.uid() = company_id);

create policy "Drivers see assigned shipments"
  on shipments for select
  using (auth.uid() = driver_id);

create policy "Public can read by tracking code"
  on shipments for select
  using (true);

create policy "Companies can insert shipments"
  on shipments for insert
  to authenticated
  with check (auth.uid() = company_id);

create policy "Drivers can update assigned shipments"
  on shipments for update
  using (auth.uid() = driver_id);

create policy "Admins full access"
  on shipments for all
  using (
    exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'admin')
  );

-- Auto-update updated_at
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger shipments_updated_at
  before update on shipments
  for each row execute function update_updated_at();

-- ============================================================
-- NOTIFICATIONS
-- ============================================================
create table if not exists notifications (
  id bigint generated always as identity primary key,
  user_id uuid references profiles(id) on delete cascade,
  type text not null,
  message text not null,
  shipment_id bigint references shipments(id),
  read boolean default false,
  created_at timestamptz default now()
);

alter table notifications enable row level security;

create policy "Users see own notifications"
  on notifications for select
  using (auth.uid() = user_id);

create policy "Users can mark notifications read"
  on notifications for update
  using (auth.uid() = user_id);

-- Enable realtime for notifications
alter publication supabase_realtime add table notifications;
alter publication supabase_realtime add table shipments;

-- ============================================================
-- RATINGS
-- ============================================================
create table if not exists ratings (
  id bigint generated always as identity primary key,
  shipment_id bigint references shipments(id),
  company_id uuid references profiles(id),
  driver_id uuid references profiles(id),
  score int check (score between 1 and 5),
  comment text,
  created_at timestamptz default now()
);

alter table ratings enable row level security;

create policy "Companies can rate their shipments"
  on ratings for insert
  to authenticated
  with check (auth.uid() = company_id);

create policy "Ratings are publicly readable"
  on ratings for select using (true);

-- ============================================================
-- QUOTES (unchanged)
-- ============================================================
create table if not exists quotes (
  id bigint generated always as identity primary key,
  name text not null,
  company text not null,
  email text not null,
  phone text,
  wilayas text,
  message text,
  status text not null default 'pending' check (status in ('pending', 'contacted', 'closed')),
  created_at timestamptz default now()
);

alter table quotes enable row level security;

create policy "Allow public inserts on quotes"
  on quotes for insert to anon with check (true);

create policy "Allow authenticated reads on quotes"
  on quotes for select to authenticated using (true);

-- ============================================================
-- DRIVER LOCATIONS (Real-time GPS tracking)
-- ============================================================
create table if not exists driver_locations (
  id bigint generated always as identity primary key,
  driver_id uuid references profiles(id) on delete cascade,
  shipment_id bigint references shipments(id),
  latitude double precision not null,
  longitude double precision not null,
  accuracy double precision,
  heading double precision,
  speed double precision,
  timestamp timestamptz default now()
);

alter table driver_locations enable row level security;

create policy "Drivers can insert their own locations"
  on driver_locations for insert
  to authenticated
  with check (auth.uid() = driver_id);

create policy "Companies can read driver locations for their shipments"
  on driver_locations for select
  using (
    exists (
      select 1 from shipments s
      where s.id = driver_locations.shipment_id
      and s.company_id = auth.uid()
    )
  );

create policy "Drivers can read their own locations"
  on driver_locations for select
  using (auth.uid() = driver_id);

create policy "Admins can read all locations"
  on driver_locations for select
  using (
    exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'admin')
  );

-- Enable realtime for driver locations
alter publication supabase_realtime add table driver_locations;

-- ============================================================
-- STORAGE BUCKET FOR DOCUMENTS
-- ============================================================
insert into storage.buckets (id, name, public)
values ('documents', 'documents', false)
on conflict (id) do nothing;

-- Storage policies for documents
create policy "Users can upload their own documents"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'documents' and auth.uid()::text = (storage.foldername(name))[1]);

create policy "Users can view their own documents"
  on storage.objects for select
  using (bucket_id = 'documents' and auth.uid()::text = (storage.foldername(name))[1]);

create policy "Admins can view all documents"
  on storage.objects for select
  using (
    bucket_id = 'documents' and
    exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'admin')
  );

-- ============================================================
-- Sample data for testing
-- ============================================================
insert into shipments (tracking_code, from_wilaya, to_wilaya, status, client_name, description, estimated_delivery, price, commission, payment_status)
values ('FDZ-2025-000001', 16, 31, 'in_transit', 'Atlas Electronics SARL', 'Electronics — 3 cartons, 15kg', current_date + 1, 4500.00, 450.00, 'paid')
on conflict do nothing;
