# UC5 Backend database

**Owner:** Joseph Huynh (100%) · **Difficulty:** 60 · **Workplan weeks:** 1–2

Create the shared relational database foundation and connect the app to it.

## Tasks
- [ ] Confirm Supabase/Postgres with the team; record it in the README and Jira
- [ ] Review `supabase/migrations/0001_profiles_onboarding.sql` (profiles table, RLS, new-user trigger) and fold it into the agreed schema
- [ ] Add `0002_*.sql` for shared tables agreed in the Week 1 data model (e.g. `plants`, `care_schedules`, `care_events`) with foreign keys to `auth.users` / `profiles`
- [ ] Row-level security on every table: a user reads/writes only their own rows
- [ ] Seed file (`supabase/seed.sql`) with sample plants and care schedules
- [ ] Extend `scripts/db-demo.mjs` (or add a script) to write and read a plant record for the submission evidence
- [ ] Document how to apply migrations in order

## Acceptance criteria
- Fresh Supabase project + migrations in order = working schema, no manual steps
- RLS verified: a second user cannot read the first user's rows
- `npm run db:demo` writes and reads back from the central database
