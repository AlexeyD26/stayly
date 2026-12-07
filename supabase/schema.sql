begin;
create extension if not exists btree_gist with schema extensions;
set local search_path = public, extensions;

create table public.favorites (
  owner uuid not null default auth.uid() references auth.users(id) on delete cascade,
  hotel integer not null check (hotel between 1 and 8),
  primary key (owner, hotel)
);

create table public.trips (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null default auth.uid() references auth.users(id) on delete cascade,
  hotel integer not null check (hotel between 1 and 8),
  start date not null,
  "end" date not null check ("end" > start),
  guests integer not null check (guests between 1 and 4),
  room text not null check (room in ('Стандарт','Люкс')),
  total bigint generated always as (
    ((array[8500,6200,11400,4700,9900,7800,5400,7200])[hotel]::bigint + case when room = 'Люкс' then 2500 else 0 end)
    * ("end" - start) * ((guests + 1) / 2)
  ) stored,
  cancelled boolean not null default false,
  created_at timestamptz not null default now(),
  exclude using gist (owner with =, hotel with =, daterange(start,"end",'[)') with &&) where (not cancelled)
);

alter table public.favorites enable row level security;
alter table public.trips enable row level security;
revoke all on public.favorites, public.trips from public, anon, authenticated;
grant select, insert(hotel), delete on public.favorites to authenticated;
grant select, insert(hotel,start,"end",guests,room), update(cancelled) on public.trips to authenticated;

create policy own_favorites on public.favorites for all to authenticated
using (owner = (select auth.uid())) with check (owner = (select auth.uid()));

create policy read_trips on public.trips for select to authenticated using (owner = (select auth.uid()));

create policy add_trip on public.trips for insert to authenticated
with check (owner = (select auth.uid()) and start >= (now() at time zone 'Europe/Moscow')::date);

create policy cancel_trip on public.trips for update to authenticated
using (owner = (select auth.uid()) and not cancelled and start > (now() at time zone 'Europe/Moscow')::date)
with check (owner = (select auth.uid()) and cancelled);
commit;
