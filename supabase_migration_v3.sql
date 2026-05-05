-- ============================================================
-- FRET-DZ — Migration: Add missing columns
-- Run this in Supabase Dashboard > SQL Editor AFTER v1 + v2
-- ============================================================

-- Add missing columns to shipments table
alter table shipments
  add column if not exists quantity int default 1,
  add column if not exists distance_km numeric(10,2),
  add column if not exists driver_name text,
  add column if not exists from_wilaya_name text,
  add column if not exists to_wilaya_name text,
  add column if not exists proof_photo text,
  add column if not exists signature text;

-- Add availability_status to profiles (in case v2 wasn't run)
alter table profiles
  add column if not exists availability_status text default 'offline'
    check (availability_status in ('online', 'busy', 'offline'));

-- Fix the handle_new_user trigger to also store role/full_name properly
create or replace function handle_new_user()
returns trigger as $$
begin
  insert into profiles (id, full_name, role, company_name, phone, wilaya_id, trade_register, driver_license, vehicle_type)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    coalesce(new.raw_user_meta_data->>'role', 'company'),
    new.raw_user_meta_data->>'company_name',
    new.raw_user_meta_data->>'phone',
    case when new.raw_user_meta_data->>'wilaya_id' is not null
         then (new.raw_user_meta_data->>'wilaya_id')::int
         else null end,
    new.raw_user_meta_data->>'trade_register',
    new.raw_user_meta_data->>'driver_license',
    new.raw_user_meta_data->>'vehicle_type'
  )
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer;

-- Ensure realtime is enabled
alter publication supabase_realtime add table notifications;
alter publication supabase_realtime add table shipments;
alter publication supabase_realtime add table driver_locations;

-- Allow admins to insert notifications for other users
create policy if not exists "Authenticated users can insert notifications"
  on notifications for insert
  to authenticated
  with check (true);

-- Allow companies/drivers to read their shipment notifications
create policy if not exists "Users can read own shipments"
  on shipments for select to authenticated
  using (auth.uid() = company_id or auth.uid() = driver_id
    or exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'admin'));

-- Allow company to update their own shipment (for cancellation)
create policy if not exists "Companies can update own shipments"
  on shipments for update to authenticated
  using (auth.uid() = company_id);

-- Allow all authenticated to read profiles (needed for driver list, admin views)
create policy if not exists "Authenticated users can read all profiles"
  on profiles for select to authenticated using (true);
