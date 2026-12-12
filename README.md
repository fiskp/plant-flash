# Gardening Assistant

Mobile-first web app that helps home gardeners track plants and care schedules.

**Stack:** React + Vite · Supabase (Postgres database + Auth)

## Run it locally

The team's Supabase database is already set up (tables, security rules, sample-data function), so
you only need the code and the connection values.

### 1. Install the tools

- [Node.js](https://nodejs.org) 24 (20 or newer works). Check with `node -v`.
- [Git](https://git-scm.com), with access to this repository.

### 2. Get the code

```
git clone https://github.com/fiskp/plant-flash.git
cd plant-flash
npm install
```

### 3. Add the connection values

```
cp .env.example .env
```

Open `.env` and fill in the three values. Get them from the team Supabase project (the **Connect**
button at the top of the dashboard), or ask a teammate who has them. Never commit `.env` or share
it publicly; it is already in `.gitignore`.

| Variable | Where to find it |
| --- | --- |
| `VITE_SUPABASE_URL` | Connect → **App Frameworks** → React / Vite. Looks like `https://<project-ref>.supabase.co` |
| `VITE_SUPABASE_ANON_KEY` | Same screen. Supabase may label it `VITE_SUPABASE_PUBLISHABLE_KEY` (`sb_publishable_…`); paste the value under the name `VITE_SUPABASE_ANON_KEY` |
| `DATABASE_URL` | Connect → **Connection String** → URI → **Session pooler**. Replace `[YOUR-PASSWORD]` with the database password. Only needed for the `db:` scripts below |

### 4. Start the app

```
npm run dev
```

Open http://localhost:5173. If you see "Supabase is not configured", check the variable names in
`.env`, then stop the server (Ctrl-C) and run `npm run dev` again: Vite only reads `.env` at startup.

### 5. Try it

1. **Create your account** and click the verification link in the email.
2. Finish onboarding (location and skill level).
3. On **Plants**, tap "Or try it with 3 sample plants", or add your own.
4. Explore Care, Settings → Profile and Settings → Account.

### Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the app at http://localhost:5173 and reloads on save |
| `npm test` | Runs the unit tests (Vitest) |
| `npm run build` | Production build into `dist/` |
| `npm run db:demo -- "Your Full Name"` | Saves a row to the central database and reads it back (environment-setup evidence) |
| `npm run db:plants -- you@example.com` | Saves a plant, care schedule and care event for that registered user and reads the schedule back |

The `db:` commands need `DATABASE_URL` in `.env`. For `db:plants`, use the email of an account
you registered in the app (Supabase → Authentication → Users lists them).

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
