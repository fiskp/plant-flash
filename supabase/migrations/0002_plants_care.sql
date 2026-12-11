-- Gardening Assistant: plants, care schedules and care events (UC5 backend database, used by UC8).
-- Every row belongs to one user; row-level security limits each user to their own rows.
-- Safe to run more than once.

create table if not exists public.plants (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name            text not null check (char_length(name) between 1 and 80),
  species         text check (char_length(species) <= 120),
  garden_location text check (char_length(garden_location) <= 120),
  planted_on      date,
  growth_stage    text not null default 'seed'
                  check (growth_stage in ('seed', 'seedling', 'vegetative', 'flowering', 'fruiting', 'dormant', 'harvested')),
  notes           text check (char_length(notes) <= 1000),
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
create index if not exists plants_user_id_idx on public.plants (user_id);

create table if not exists public.care_schedules (
  id            uuid primary key default gen_random_uuid(),
  plant_id      uuid not null references public.plants (id) on delete cascade,
  user_id       uuid not null default auth.uid() references auth.users (id) on delete cascade,
  care_type     text not null check (care_type in ('water', 'fertilize', 'prune', 'repot', 'harvest', 'inspect')),
  interval_days integer not null check (interval_days between 1 and 365),
  active        boolean not null default true,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  unique (plant_id, care_type)
);
create index if not exists care_schedules_user_id_idx on public.care_schedules (user_id);

create table if not exists public.care_events (
  id          uuid primary key default gen_random_uuid(),
  plant_id    uuid not null references public.plants (id) on delete cascade,
  schedule_id uuid references public.care_schedules (id) on delete set null,
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  care_type   text not null check (care_type in ('water', 'fertilize', 'prune', 'repot', 'harvest', 'inspect')),
  done_at     timestamptz not null default now(),
  notes       text check (char_length(notes) <= 500)
);
create index if not exists care_events_plant_done_idx on public.care_events (plant_id, done_at desc);
create index if not exists care_events_user_id_idx on public.care_events (user_id);

-- set_updated_at() is defined in 0001.
drop trigger if exists plants_set_updated_at on public.plants;
create trigger plants_set_updated_at before update on public.plants
  for each row execute function public.set_updated_at();
drop trigger if exists care_schedules_set_updated_at on public.care_schedules;
create trigger care_schedules_set_updated_at before update on public.care_schedules
  for each row execute function public.set_updated_at();

-- True when the plant exists and belongs to the signed-in user. Used so a user can't attach
-- schedules or events to someone else's plant.
create or replace function public.owns_plant(target uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.plants where id = target and user_id = auth.uid());
$$;

alter table public.plants enable row level security;
alter table public.care_schedules enable row level security;
alter table public.care_events enable row level security;

drop policy if exists "plants_own" on public.plants;
create policy "plants_own" on public.plants
  for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists "care_schedules_own" on public.care_schedules;
create policy "care_schedules_own" on public.care_schedules
  for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid() and public.owns_plant(plant_id));

drop policy if exists "care_events_own" on public.care_events;
create policy "care_events_own" on public.care_events
  for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid() and public.owns_plant(plant_id));

-- Adds three sample plants with schedules and some care history to the signed-in user's
-- garden. Called from the app's empty state (supabase.rpc('seed_demo_garden')) and by seed.sql.
create or replace function public.seed_demo_garden(target uuid default auth.uid())
returns integer language plpgsql security definer set search_path = public as $$
declare
  basil uuid;
  tomato uuid;
  pothos uuid;
begin
  if target is null then
    raise exception 'Not signed in';
  end if;
  -- Only a service connection (no auth.uid()) may seed another user's garden.
  if auth.uid() is not null and target <> auth.uid() then
    raise exception 'You can only seed your own garden';
  end if;

  insert into plants (user_id, name, species, garden_location, planted_on, growth_stage, notes)
  values (target, 'Sweet basil', 'Ocimum basilicum', 'Kitchen window', current_date - 40, 'vegetative',
          'Pinch the flower buds to keep leaves coming.')
  returning id into basil;
  insert into plants (user_id, name, species, garden_location, planted_on, growth_stage)
  values (target, 'Cherry tomato', 'Solanum lycopersicum', 'Backyard bed', current_date - 75, 'flowering')
  returning id into tomato;
  insert into plants (user_id, name, species, garden_location, planted_on, growth_stage)
  values (target, 'Golden pothos', 'Epipremnum aureum', 'Living room', current_date - 300, 'vegetative')
  returning id into pothos;

  insert into care_schedules (user_id, plant_id, care_type, interval_days) values
    (target, basil, 'water', 2), (target, basil, 'prune', 14),
    (target, tomato, 'water', 3), (target, tomato, 'fertilize', 14), (target, tomato, 'inspect', 7),
    (target, pothos, 'water', 7), (target, pothos, 'fertilize', 30);

  insert into care_events (user_id, plant_id, schedule_id, care_type, done_at)
  select target, s.plant_id, s.id, s.care_type, now() - make_interval(days => s.interval_days - 1)
  from care_schedules s where s.plant_id in (basil, pothos);
  insert into care_events (user_id, plant_id, schedule_id, care_type, done_at)
  select target, s.plant_id, s.id, s.care_type, now() - make_interval(days => s.interval_days + 1)
  from care_schedules s where s.plant_id = tomato;

  return 3;
end;
$$;

revoke all on function public.seed_demo_garden(uuid) from public, anon;
grant execute on function public.seed_demo_garden(uuid) to authenticated;
