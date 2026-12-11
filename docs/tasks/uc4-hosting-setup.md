# UC4 Hosting setup

**Owner:** Brian Gomez Garcia (100%) · **Difficulty:** 30 · **Workplan weeks:** 1, 3

Configure Cloudflare Pages hosting and the development preview.

## Tasks
- [ ] Confirm the stack decision (Cloudflare Pages) with the team; record it in the README and Jira
- [ ] Connect the GitHub repo to Cloudflare Pages: build `npm run build`, output `dist/`, Node 20+
- [ ] Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` for Production and Preview environments
- [ ] Confirm `public/_redirects` (`/* /index.html 200`) makes deep links like `/settings/account` load
- [ ] Add the production and `*.pages.dev` preview URLs to Supabase Auth Site URL / Redirect URLs
- [ ] Document the deploy and preview URLs in the README

## Acceptance criteria
- Every push to `main` deploys; every PR gets a preview URL
- Refreshing any route on the deployed site loads the app (no 404)
- Email verification links from Supabase return to the deployed app
