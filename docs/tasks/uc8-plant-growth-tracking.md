# UC8 Plant growth cycle tracking

**Owner:** Brian Gomez Garcia (54 pts) · **Also:** Joseph Huynh (48 pts), Joanna Keziah Austin (28 pts) · **Difficulty:** 130 · **Workplan weeks:** 2–3

Model plants and care schedules, then connect them to saved user records.

## Suggested split (confirm in Jira)
- **Joseph:** `plants`, `care_schedules`, `care_events` tables, RLS, seed data (with UC5)
- **Brian:** data access layer (`src/plants/api.js`), growth stage logic, next-care-due calculation with unit tests
- **Joanna:** My Plants list, plant detail, add/edit plant and log-care screens inside the UC6 shell

## Tasks
- [ ] Data model: plant (name, species/common name, planted date, growth stage, location in garden), care schedule (type, interval), care event (done at, notes)
- [ ] CRUD for plants owned by the signed-in user
- [ ] Care schedule per plant; "next due" computed from the last event
- [ ] Log a care event; growth stage update
- [ ] Empty, loading and error states

## Acceptance criteria
- A user adds a plant with a schedule, logs care, and sees the next due date after reload
- Users only see their own plants (RLS)
- Pure logic (due dates, stage transitions) has Vitest coverage
