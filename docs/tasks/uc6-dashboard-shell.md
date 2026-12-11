# UC6 Dashboard shell and project-wide interface

**Owner:** Joanna Keziah Austin (100%) · **Difficulty:** 80 · **Workplan weeks:** 1–3

Build the mobile-first interface shell for all planned app areas.

## Tasks
- [ ] Agree the mobile screen / route map with the team in Week 1
- [ ] App layout with persistent navigation (bottom tab bar on mobile): Home, My Plants, Care, Identify, Community, Settings
- [ ] Replace `HomePlaceholder` (`src/pages/Placeholders.jsx`) with the dashboard, keeping the profile greeting and log out
- [ ] Settings hub linking to `/settings/account` (UC9) and the profile/preferences screen (UC7)
- [ ] Later-phase areas (species identification, community, offline sync) show a clear "planned feature" state
- [ ] Shared UI pieces in `src/styles.css` / components: buttons, cards, empty and error states

## Acceptance criteria
- Every menu item, button and link goes somewhere; navigation has no dead ends
- Usable at 360px width; keyboard navigable; visible focus; active tab indicated
- Signed-out users are redirected to `/login`; incomplete onboarding goes to `/onboarding`
