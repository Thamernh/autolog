-- v0.3: car documents wallet (Istimara, insurance, MVPI/Fahas, driving licence).
create type doc_kind as enum ('registration','insurance','inspection','license','other');

create table public.vehicle_documents (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  vehicle_id uuid references public.vehicles(id) on delete cascade,   -- null for the driving licence
  kind doc_kind not null,
  label text,
  number text,
  provider text,                                                     -- insurer or inspection centre
  expiry_date date not null,
  notes text,
  created_at timestamptz not null default now(),
  check (kind = 'license' or vehicle_id is not null)
);

create index on public.vehicle_documents(owner_id, expiry_date);

alter table public.vehicle_documents enable row level security;
create policy "own documents" on public.vehicle_documents for all
  using (owner_id = auth.uid() and (vehicle_id is null or public.owns_vehicle(vehicle_id)))
  with check (owner_id = auth.uid() and (vehicle_id is null or public.owns_vehicle(vehicle_id)));
