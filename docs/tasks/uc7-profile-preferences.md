# UC7 User profile and preferences

**Owner:** Thrity Golzari (76 pts) · **Also:** Brian Gomez Garcia (24 pts) · **Difficulty:** 100 · **Workplan weeks:** 2–3

Support profile creation, saving, viewing, editing, deletion, location, skill level and preferences.

## Tasks
- [ ] Profile view screen (display name, location, skill level, preferences) from `public.profiles`
- [ ] Edit profile: reuse onboarding location search (`src/onboarding/onboardingData.js`) and `SKILL_LEVELS` from `src/lib/validation.js`
- [ ] Preferences: agree fields with Joseph (UC5), e.g. units, notification reminders, garden type; add a migration
- [ ] Delete account/profile: confirmation step; server-side deletion (Supabase Edge Function or RPC with `security definer`) since the anon key cannot delete `auth.users`
- [ ] Split of work between Thrity and Brian recorded in Jira

## Acceptance criteria
- A user can create (via onboarding), view, edit and delete their profile; changes persist after reload
- Validation and error messages on every field
- Deleting removes the profile and its dependent rows; the user is signed out
