-- AutoLog v1 schema: personal garage (MVP). Community, workshops and admin come in later migrations.
create extension if not exists "pgcrypto";

create type record_category as enum ('oil','battery','brakes','tyres','ac','engine','fluids','suspension','other');
create type record_type as enum ('maintenance','repair');
create type record_source as enum ('voice','manual','scan');
create type reminder_kind as enum ('service','warranty','document');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  locale text not null default 'ar' check (locale in ('ar','en')),
  city text,
  share_anonymized boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.vehicles (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  make text not null,
  model text not null,
  year int not null check (year between 1960 and 2100),
  nickname text,
  plate text,
  vin text,
  odometer_km int not null default 0 check (odometer_km >= 0),
  created_at timestamptz not null default now()
);

create table public.mileage_logs (
  id uuid primary key default gen_random_uuid(),
  vehicle_id uuid not null references public.vehicles(id) on delete cascade,
  odometer_km int not null check (odometer_km >= 0),
  logged_on date not null default current_date,
  source text not null default 'manual'
);

create table public.service_records (
  id uuid primary key default gen_random_uuid(),
  vehicle_id uuid not null references public.vehicles(id) on delete cascade,
  type record_type not null default 'maintenance',
  category record_category not null,
  title text not null,
  service_date date not null,
  odometer_km int check (odometer_km >= 0),
  cost_sar numeric(10,2) check (cost_sar >= 0),
  workshop_name text,
  parts text,
  notes text,
  source record_source not null default 'manual',
  transcript text,
  created_at timestamptz not null default now()
);

create table public.invoices (
  id uuid primary key default gen_random_uuid(),
  record_id uuid not null references public.service_records(id) on delete cascade,
  storage_path text not null,           -- private bucket "invoices/{owner_id}/..."
  vat_number text,
  total_sar numeric(10,2),
  created_at timestamptz not null default now()
);

create table public.warranties (
  id uuid primary key default gen_random_uuid(),
  vehicle_id uuid not null references public.vehicles(id) on delete cascade,
  record_id uuid references public.service_records(id) on delete set null,
  item text not null,
  brand text,
  start_date date not null,
  months int not null check (months > 0)
);

create table public.reminders (
  id uuid primary key default gen_random_uuid(),
  vehicle_id uuid not null references public.vehicles(id) on delete cascade,
  source_record_id uuid references public.service_records(id) on delete set null,
  kind reminder_kind not null default 'service',
  title text not null,
  due_km int,
  due_date date,
  done boolean not null default false,
  check (due_km is not null or due_date is not null)
);

create table public.ai_usage (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users(id) on delete set null,
  feature text not null,                -- 'stt' | 'extract' | 'ocr'
  input_units int,                      -- seconds of audio or tokens
  output_units int,
  model text,
  created_at timestamptz not null default now()
);

create index on public.vehicles(owner_id);
create index on public.service_records(vehicle_id, service_date desc);
create index on public.reminders(vehicle_id) where not done;
create index on public.warranties(vehicle_id);

-- Ownership helper: true when the vehicle belongs to the caller.
create or replace function public.owns_vehicle(v uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.vehicles where id = v and owner_id = auth.uid());
$$;

alter table public.profiles enable row level security;
alter table public.vehicles enable row level security;
alter table public.mileage_logs enable row level security;
alter table public.service_records enable row level security;
alter table public.invoices enable row level security;
alter table public.warranties enable row level security;
alter table public.reminders enable row level security;
alter table public.ai_usage enable row level security;

create policy "own profile" on public.profiles for all using (id = auth.uid()) with check (id = auth.uid());
create policy "own vehicles" on public.vehicles for all using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create policy "own mileage" on public.mileage_logs for all using (public.owns_vehicle(vehicle_id)) with check (public.owns_vehicle(vehicle_id));
create policy "own records" on public.service_records for all using (public.owns_vehicle(vehicle_id)) with check (public.owns_vehicle(vehicle_id));
create policy "own warranties" on public.warranties for all using (public.owns_vehicle(vehicle_id)) with check (public.owns_vehicle(vehicle_id));
create policy "own reminders" on public.reminders for all using (public.owns_vehicle(vehicle_id)) with check (public.owns_vehicle(vehicle_id));
create policy "own invoices" on public.invoices for all
  using (exists (select 1 from public.service_records r where r.id = record_id and public.owns_vehicle(r.vehicle_id)))
  with check (exists (select 1 from public.service_records r where r.id = record_id and public.owns_vehicle(r.vehicle_id)));
-- ai_usage: written by edge functions with the service role only; users can read their own.
create policy "read own usage" on public.ai_usage for select using (user_id = auth.uid());

-- Create a profile row on sign-up.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name) values (new.id, coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)));
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- Keep the vehicle odometer at the highest value seen.
create or replace function public.bump_odometer() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.odometer_km is not null then
    update public.vehicles set odometer_km = greatest(odometer_km, new.odometer_km) where id = new.vehicle_id;
  end if;
  return new;
end $$;
create trigger records_bump_odometer after insert or update of odometer_km on public.service_records for each row execute function public.bump_odometer();
create trigger mileage_bump_odometer after insert on public.mileage_logs for each row execute function public.bump_odometer();

-- Private storage bucket for invoice photos.
insert into storage.buckets (id, name, public) values ('invoices', 'invoices', false) on conflict do nothing;
create policy "own invoice files" on storage.objects for all
  using (bucket_id = 'invoices' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'invoices' and (storage.foldername(name))[1] = auth.uid()::text);
