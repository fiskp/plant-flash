// Temporary screens so the auth/onboarding flows have somewhere to land.
// Replace with the real dashboard shell (UC6) and password reset flow (UC2).
import { Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthProvider.jsx';

export function HomePlaceholder() {
  const { profile, signOut } = useAuth();
  return (
    <main className="page">
      <h1>Hi {profile?.display_name ?? 'gardener'} 🌿</h1>
      <p className="muted">
        Gardening in {profile?.location_label} · {profile?.skill_level} gardener
      </p>
      <p className="hint">Dashboard coming soon.</p>
      <p>
        <Link className="btn secondary" to="/settings/account">Account settings</Link>
      </p>
      <button type="button" className="btn link" onClick={signOut}>Log out</button>
    </main>
  );
}

export function ResetPasswordPlaceholder() {
  return (
    <main className="page auth">
      <h1>Reset password</h1>
      <p className="muted">Password reset is coming soon.</p>
      <Link to="/login">Back to log in</Link>
    </main>
  );
}
