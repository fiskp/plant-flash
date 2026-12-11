import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { supabase } from '../lib/supabase.js';
import { authRedirectError, friendlyAuthError, validateNewPassword } from '../lib/validation.js';
import { useAuth } from './AuthProvider.jsx';
import { FormMessage } from './Field.jsx';
import NewPasswordFields from './NewPasswordFields.jsx';

/**
 * UC2 Password reset flow (Thrity Golzari), step 2: the link in the reset email signs the user
 * in to a recovery session and lands here to choose a new password.
 */
export default function UpdatePasswordPage() {
  const { user, loading, recovering, finishRecovery } = useAuth();
  const [linkError] = useState(() => authRedirectError(window.location.href));
  const [values, setValues] = useState({ password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);

  if (loading) {
    return (
      <main className="page center" aria-busy="true">
        <p className="muted">Checking your reset link…</p>
      </main>
    );
  }

  // Only a session that came from a reset email may set a password without the current one.
  if (!done && (linkError || !user || !recovering)) {
    if (user && !linkError) return <Navigate to="/settings/account" replace />;
    return (
      <Navigate
        to="/reset-password"
        replace
        state={{ reason: `${linkError || 'That reset link is invalid.'} Enter your email to get a new one.` }}
      />
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError('');
    const nextErrors = validateNewPassword(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setSaving(true);
    const { error } = await supabase.auth.updateUser({ password: values.password });
    setSaving(false);
    if (error) {
      setServerError(friendlyAuthError(error));
      return;
    }
    finishRecovery();
    setDone(true);
  }

  return (
    <main className="page auth">
      <header className="auth-header">
        <span className="logo" aria-hidden="true">🔑</span>
        <h1>Choose a new password</h1>
        {user && <p className="muted">For {user.email}</p>}
      </header>

      {done ? (
        <section className="card">
          <FormMessage kind="success">Your password has been changed. You’re signed in.</FormMessage>
          <Link className="btn primary" to="/">
            Continue to my garden
          </Link>
        </section>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="card">
          <FormMessage>{serverError}</FormMessage>
          <NewPasswordFields values={values} errors={errors} onChange={(patch) => setValues((v) => ({ ...v, ...patch }))} />
          <button type="submit" className="btn primary" disabled={saving}>
            {saving ? 'Saving…' : 'Save new password'}
          </button>
        </form>
      )}
    </main>
  );
}
