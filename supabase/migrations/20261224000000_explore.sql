-- v0.5: community cases, workshop directory, reviews, booking requests.
-- The app ships with sample data for these until this is deployed and seeded with real workshops.
create type case_outcome as enum ('ok','partial','bad');

create table public.workshops (
  id uuid primary key default gen_random_uuid(),
  name_en text not null, name_ar text not null,
  area_en text, area_ar text, city text not null,
  lat double precision, lng double precision,
  cost_level smallint check (cost_level between 1 and 3),
  verified boolean not null default false,          -- set by admins after CR / licence check
  makes text[] not null default '{}', specs text[] not null default '{}',
  phone text, hours_en text, hours_ar text,
  created_at timestamptz not null default now()
);

create table public.repair_cases (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  record_id uuid references public.service_records(id) on delete set null,
  problem text not null,
  title text not null,
  car text not null,                                 -- "2017 Ford F-150 Raptor 3.5L", never the plate
  km int,
  workshop_id uuid references public.workshops(id) on delete set null,
  cost_sar numeric(10,2),
  outcome case_outcome not null,
  recurrence text,
  evidence smallint not null default 1 check (evidence between 1 and 3),
  downtime_days int not null default 0,
  created_at timestamptz not null default now()
);

create table public.case_votes (
  case_id uuid references public.repair_cases(id) on delete cascade,
  user_id uuid references auth.users(id) on delete cascade default auth.uid(),
  primary key (case_id, user_id)
);

create table public.workshop_reviews (
  id uuid primary key default gen_random_uuid(),
  workshop_id uuid not null references public.workshops(id) on delete cascade,
  author_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  stars smallint not null check (stars between 1 and 5),
  body text,
  invoice_id uuid references public.invoices(id) on delete set null,   -- verified when present
  created_at timestamptz not null default now(),
  unique (workshop_id, author_id)
);

create table public.booking_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  workshop_id uuid not null references public.workshops(id) on delete cascade,
  vehicle_id uuid references public.vehicles(id) on delete set null,
  service text not null, preferred_date date not null, slot text, note text,
  status text not null default 'requested' check (status in ('requested','confirmed','declined','done')),
  created_at timestamptz not null default now()
);

create table public.saved_items (
  user_id uuid references auth.users(id) on delete cascade default auth.uid(),
  kind text not null check (kind in ('workshop','case')),
  item_id uuid not null,
  primary key (user_id, kind, item_id)
);

alter table public.workshops enable row level security;
alter table public.repair_cases enable row level security;
alter table public.case_votes enable row level security;
alter table public.workshop_reviews enable row level security;
alter table public.booking_requests enable row level security;
alter table public.saved_items enable row level security;

-- Public directory and community: anyone signed in can read; authors manage their own rows.
create policy "read workshops" on public.workshops for select using (true);
create policy "read cases" on public.repair_cases for select using (true);
create policy "own cases" on public.repair_cases for insert with check (author_id = auth.uid());
create policy "edit own cases" on public.repair_cases for update using (author_id = auth.uid());
create policy "delete own cases" on public.repair_cases for delete using (author_id = auth.uid());
create policy "read votes" on public.case_votes for select using (true);
create policy "own votes" on public.case_votes for insert with check (user_id = auth.uid());
create policy "unvote" on public.case_votes for delete using (user_id = auth.uid());
create policy "read reviews" on public.workshop_reviews for select using (true);
create policy "own reviews" on public.workshop_reviews for insert with check (author_id = auth.uid());
create policy "edit own reviews" on public.workshop_reviews for update using (author_id = auth.uid());
create policy "delete own reviews" on public.workshop_reviews for delete using (author_id = auth.uid());
create policy "own bookings" on public.booking_requests for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own saved" on public.saved_items for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Aggregates the app reads instead of computing client-side.
create view public.workshop_stats with (security_invoker = true) as
  select w.id as workshop_id,
         coalesce(round(avg(r.stars)::numeric, 1), 0) as rating,
         count(r.id) as review_count,
         (select count(*) from public.repair_cases c where c.workshop_id = w.id) as cases_count
  from public.workshops w left join public.workshop_reviews r on r.workshop_id = w.id
  group by w.id;
