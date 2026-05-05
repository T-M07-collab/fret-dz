-- ============================================================
-- FRET-DZ Additional Schema — Features Update
-- Run in: Supabase Dashboard > SQL Editor
-- ============================================================

-- 1. Driver availability status
alter table profiles
  add column if not exists availability_status text default 'online'
    check (availability_status in ('online', 'busy', 'offline'));

-- 2. Messages table (In-App Chat)
create table if not exists messages (
  id bigint generated always as identity primary key,
  sender_id uuid references profiles(id) on delete cascade,
  receiver_id uuid references profiles(id) on delete cascade,
  content text not null,
  read boolean default false,
  created_at timestamptz default now()
);

alter table messages enable row level security;

create policy "Users can send messages"
  on messages for insert
  to authenticated
  with check (auth.uid() = sender_id);

create policy "Users can read their own messages"
  on messages for select
  using (auth.uid() = sender_id or auth.uid() = receiver_id);

create policy "Users can mark messages as read"
  on messages for update
  using (auth.uid() = receiver_id);

-- Enable realtime for messages
alter publication supabase_realtime add table messages;

-- 3. Subscriptions table
create table if not exists subscriptions (
  id bigint generated always as identity primary key,
  user_id uuid references profiles(id) on delete cascade,
  plan text not null default 'free' check (plan in ('free', 'premium', 'enterprise')),
  status text not null default 'active' check (status in ('active', 'cancelled', 'expired')),
  started_at timestamptz default now(),
  expires_at timestamptz,
  created_at timestamptz default now()
);

alter table subscriptions enable row level security;

create policy "Users can view own subscription"
  on subscriptions for select
  using (auth.uid() = user_id);

create policy "Admins can manage subscriptions"
  on subscriptions for all
  using (
    exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'admin')
  );

-- 4. Loyalty points table
create table if not exists loyalty_points (
  id bigint generated always as identity primary key,
  user_id uuid references profiles(id) on delete cascade,
  points int not null default 0,
  reason text,
  shipment_id bigint references shipments(id),
  created_at timestamptz default now()
);

alter table loyalty_points enable row level security;

create policy "Users can view own loyalty points"
  on loyalty_points for select
  using (auth.uid() = user_id);

create policy "System can insert loyalty points"
  on loyalty_points for insert
  to authenticated
  with check (true);

-- 5. Shipment photos table
create table if not exists shipment_photos (
  id bigint generated always as identity primary key,
  shipment_id bigint references shipments(id) on delete cascade,
  driver_id uuid references profiles(id),
  photo_url text not null,
  type text not null default 'proof' check (type in ('before', 'after', 'proof', 'damage')),
  created_at timestamptz default now()
);

alter table shipment_photos enable row level security;

create policy "Drivers can upload photos for their shipments"
  on shipment_photos for insert
  to authenticated
  with check (auth.uid() = driver_id);

create policy "Companies and drivers can view photos for their shipments"
  on shipment_photos for select
  using (
    auth.uid() = driver_id or
    exists (select 1 from shipments s where s.id = shipment_id and s.company_id = auth.uid()) or
    exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'admin')
  );

-- 6. Digital signatures on shipments
alter table shipments
  add column if not exists signature_url text,
  add column if not exists signature_at timestamptz;

-- 7. Storage bucket for photos
insert into storage.buckets (id, name, public)
values ('shipment-photos', 'shipment-photos', true)
on conflict (id) do nothing;

create policy "Drivers can upload shipment photos"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'shipment-photos');

create policy "Public can view shipment photos"
  on storage.objects for select
  using (bucket_id = 'shipment-photos');

-- 8. Auto-grant loyalty points on delivery
create or replace function grant_loyalty_on_delivery()
returns trigger as $$
begin
  if new.status = 'delivered' and old.status != 'delivered' then
    -- 10 points for company per delivery
    if new.company_id is not null then
      insert into loyalty_points (user_id, points, reason, shipment_id)
      values (new.company_id, 10, 'Delivery completed', new.id);
    end if;
    -- 20 points for driver per delivery
    if new.driver_id is not null then
      insert into loyalty_points (user_id, points, reason, shipment_id)
      values (new.driver_id, 20, 'Delivery completed', new.id);
    end if;
  end if;
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_shipment_delivered on shipments;
create trigger on_shipment_delivered
  after update on shipments
  for each row execute function grant_loyalty_on_delivery();

-- 9. Delivery proof columns (base64 stored directly — no Storage needed)
alter table shipments
  add column if not exists delivered_at timestamptz,
  add column if not exists proof_photo_url text,
  add column if not exists qr_confirmed boolean default false;
-- Note: signature_url already added in step 6 above

