# Gardening Assistant

Mobile-first web app that helps home gardeners track plants and care schedules.

**Stack:** React + Vite (static site, hosted on Cloudflare Pages) · Supabase (Postgres database + Auth)

## Setup

1. Install Node.js 20+ and clone this repo.
2. `npm install`
3. `cp .env.example .env` and fill in the values from the team Supabase project
   (Project Settings → API for the URL/anon key, Project Settings → Database for `DATABASE_URL`).
   Never commit `.env`.
4. Run the SQL files in `supabase/migrations/` in order (Supabase dashboard → SQL Editor).
5. `npm run dev` and open the printed URL.

| Command | What it does |
| --- | --- |
| `npm run dev` | Local dev server |
| `npm test` | Unit tests (Vitest) |
| `npm run build` | Production build into `dist/` (Cloudflare Pages build output) |
| `npm run db:demo -- "Your Full Name"` | Saves a row to the central database and reads it back (environment-setup demo) |

### Supabase Auth settings

Authentication → URL Configuration: set **Site URL** to the deployed URL and add
`http://localhost:5173/**` plus the Cloudflare Pages preview URL under **Redirect URLs**, so
verification and email-change links return to the app.

## Use cases and owners

| UC | Feature | Owner | Code |
| --- | --- | --- | --- |
| 1 | Authentication system (register, log in, email verification) | Daksha Arvind | `src/auth/` |
| 2 | Password reset flow | Thrity Golzari | `/reset-password` (placeholder) |
| 3 | Onboarding guide (location + skill level → profile) | Daksha Arvind | `src/onboarding/` |
| 4 | Hosting setup | Brian Gomez Garcia | |
| 5 | Backend database | Joseph Huynh | `supabase/migrations/` |
| 6 | Dashboard shell and navigation | Joanna Keziah Austin | `/` (placeholder) |
| 7 | User profile and preferences | Thrity Golzari, Brian Gomez Garcia | |
| 8 | Plant growth cycle tracking | Brian Gomez Garcia, Joseph Huynh, Joanna Keziah Austin | |
| 9 | Account settings and verification | Daksha Arvind (name, email change, verification), Thrity Golzari (password) | `src/settings/` |
