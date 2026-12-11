# Gardening Assistant

Mobile-first web app that helps home gardeners track plants and care schedules.

**Stack:** React + Vite (static site, hosted on Cloudflare Pages) · Supabase (Postgres database + Auth)

## Setup

1. Install Node.js 24 (see `.nvmrc`; 20+ works) and clone this repo.
2. `npm install`
3. `cp .env.example .env` and fill in the values from the team Supabase project
   (Project Settings → API for the URL/anon key, Project Settings → Database for `DATABASE_URL`).
   Never commit `.env`.
4. `npm run db:migrate` applies `supabase/migrations/*.sql` in order and records each one in
   `public.schema_migrations`, so re-running only applies new files. Add `-- --seed` to give every
   user without plants a demo garden. (Pasting the files into the SQL Editor in order also works.)
5. `npm run dev` and open the printed URL.

| Command | What it does |
| --- | --- |
| `npm run dev` | Local dev server |
| `npm test` | Unit tests (Vitest) |
| `npm run build` | Production build into `dist/` (Cloudflare Pages build output) |
| `npm run deploy` | Builds and deploys `dist/` to Cloudflare Pages by hand (needs `npx wrangler login`) |
| `npm run db:demo -- "Your Full Name"` | Saves a row to the central database and reads it back (environment-setup demo) |
| `npm run db:migrate` | Applies new SQL migrations to the central database |
| `npm run db:plants -- you@example.com` | Saves a plant, schedule and care event for that user and reads the schedule back |

## Hosting (Cloudflare Pages)

The app is a static site. GitHub Actions builds and deploys it:

- **CI** (`.github/workflows/ci.yml`): every PR and push to `main` runs `npm ci`, `npm test`, `npm run build`.
- **Deploy** (`.github/workflows/deploy.yml`): a push to `main` deploys to production; a push to any
  other branch deploys a preview at `https://<branch>.plant-flash.pages.dev`. The job summary
  shows the URL.
- `public/_redirects` sends every path to `index.html` so deep links like `/plants/123` load.
  `public/_headers` adds security headers and long-term caching for hashed assets.

One-time setup:

1. Cloudflare dashboard → Workers & Pages → Create → Pages → **Direct Upload**, project name
   `plant-flash`, production branch `main` (or `npx wrangler pages project create plant-flash --production-branch main`).
2. Cloudflare → My Profile → API Tokens → create a token with **Account · Cloudflare Pages · Edit**.
3. GitHub repo → Settings → Secrets and variables → Actions:
   - Secrets: `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`
   - Variables: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` (public by design; RLS protects data)
4. Add the production URL and `https://*.plant-flash.pages.dev/**` to Supabase Auth (below).

Until the secrets exist the deploy workflow skips itself with a notice instead of failing.

### Supabase Auth settings

Authentication → URL Configuration: set **Site URL** to the deployed URL and add
`http://localhost:5173/**` plus the Cloudflare Pages preview URL under **Redirect URLs**, so
verification, email-change and password-reset links (`/update-password`) return to the app.
Under Authentication → Emails, the **Reset password** template's link must use `{{ .ConfirmationURL }}`.

## Database schema

All tables are in `public` with row-level security: a signed-in user can only read and write rows
whose `user_id` (or `id` for profiles) is their own.

| Table | Purpose | Migration |
| --- | --- | --- |
| `profiles` | Display name, location, skill level, onboarding status (1:1 with `auth.users`); preferences: units, care reminders, garden types | 0001, 0003 |
| `plants` | A user's plants: name, species, garden location, planted date, growth stage | 0002 |
| `care_schedules` | Per-plant recurring care (water, fertilize, prune, …) every N days | 0002 |
| `care_events` | Care actually done, used to compute when each schedule is next due | 0002 |

`delete_own_account()` (RPC) deletes the caller's auth user; everything they own cascades.
`seed_demo_garden()` (RPC) adds three sample plants with schedules and history to the caller's garden.

## Use cases and owners

| UC | Feature | Owner | Code |
| --- | --- | --- | --- |
| 1 | Authentication system (register, log in, email verification) | Daksha Arvind | `src/auth/` |
| 2 | Password reset flow | Thrity Golzari | `src/auth/ResetPasswordPage.jsx`, `src/auth/UpdatePasswordPage.jsx` |
| 3 | Onboarding guide (location + skill level → profile) | Daksha Arvind | `src/onboarding/` |
| 4 | Hosting setup | Brian Gomez Garcia | `.github/workflows/`, `wrangler.toml`, `public/_headers` |
| 5 | Backend database | Joseph Huynh | `supabase/`, `scripts/migrate.mjs`, `scripts/plant-demo.mjs` |
| 6 | Dashboard shell and navigation | Joanna Keziah Austin | `src/shell/`, `src/pages/`, `src/settings/SettingsPage.jsx` |
| 7 | User profile and preferences | Thrity Golzari, Brian Gomez Garcia | `src/profile/`, `0003_profile_preferences.sql` |
| 8 | Plant growth cycle tracking | Brian Gomez Garcia, Joseph Huynh, Joanna Keziah Austin | `src/plants/` |
| 9 | Account settings and verification | Daksha Arvind (name, email change, verification), Thrity Golzari (password change) | `src/settings/AccountSettingsPage.jsx` |
