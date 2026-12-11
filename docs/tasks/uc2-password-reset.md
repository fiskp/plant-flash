# UC2 Password reset flow

**Owner:** Thrity Golzari (100%) · **Difficulty:** 20 · **Workplan weeks:** 2–3

Let a user request and complete a password reset using Supabase Auth.

## Tasks
- [ ] Replace `ResetPasswordPlaceholder` (`src/pages/Placeholders.jsx`) with a request form: email → `supabase.auth.resetPasswordForEmail(email, { redirectTo: redirectTo('/update-password') })`
- [ ] Add an `/update-password` route that handles the recovery session (`PASSWORD_RECOVERY` event in `AuthProvider`) and calls `supabase.auth.updateUser({ password })`
- [ ] Reuse `validateEmail` / `validatePassword` from `src/lib/validation.js` and `Field` from `src/auth/Field.jsx`
- [ ] Add "Forgot password?" link on `LoginPage` if not already present
- [ ] Add `/update-password` to Supabase **Redirect URLs**

## Acceptance criteria
- Request form always shows the same confirmation message (does not reveal whether an email exists)
- Reset link signs the user in to a recovery session and lets them set a new password, then lands on `/`
- Expired/invalid link shows an error with a way to request a new one
- Validation and error states are accessible (labels, `aria-live` errors)
