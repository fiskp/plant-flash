-- Sample data for development: gives every user who has no plants yet the demo garden.
-- Run after the migrations (npm run db:migrate -- --seed, or paste into the SQL Editor).
select u.email, public.seed_demo_garden(u.id) as plants_added
from auth.users u
where not exists (select 1 from public.plants p where p.user_id = u.id);
