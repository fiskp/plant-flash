# UC9 Account settings: password change

**Owner of this slice:** Thrity Golzari (40%, 12 pts) · UC9 lead: Daksha Arvind · **Workplan week:** 2

Daksha's share (display name, email change, verification) is in PR #1. This branch covers the password section of `src/settings/AccountSettingsPage.jsx`.

## Tasks
- [ ] Replace the "Changing your password is coming soon" placeholder with a change-password form
- [ ] Re-authenticate with the current password (`signInWithPassword`) before `supabase.auth.updateUser({ password })`
- [ ] Reuse `validatePassword` and the confirm-match check from registration
- [ ] Share the update-password form component with UC2 if possible

## Acceptance criteria
- Wrong current password shows an error and does not change anything
- New password is validated and confirmed; success message shown; session stays signed in
- Can log out and log back in with the new password
