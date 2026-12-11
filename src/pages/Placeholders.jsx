// Temporary screen so the login page's "Forgot password?" link has somewhere to land.
// Replace with the real password reset flow (UC2).
import { Link } from 'react-router-dom';

export function ResetPasswordPlaceholder() {
  return (
    <main className="page auth">
      <h1>Reset password</h1>
      <p className="muted">Password reset is coming soon.</p>
      <Link to="/login">Back to log in</Link>
    </main>
  );
}
