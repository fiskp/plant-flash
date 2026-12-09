import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './AuthProvider.jsx';

function Loading() {
  return (
    <main className="page center" aria-busy="true">
      <p className="muted">Loading…</p>
    </main>
  );
}

/** Pages that need a signed-in user. Sends new users to onboarding until they finish it. */
export function RequireAuth({ children, allowIncompleteOnboarding = false }) {
  const { user, profile, loading } = useAuth();
  const location = useLocation();

  if (loading) return <Loading />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (!allowIncompleteOnboarding && !profile?.onboarding_completed_at) {
    return <Navigate to="/onboarding" replace />;
  }
  return children;
}

/** Login/register pages: a signed-in user goes straight into the app instead. */
export function GuestOnly({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <Loading />;
  if (user) return <Navigate to="/" replace />;
  return children;
}
