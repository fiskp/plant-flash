import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { redirectTo, supabase } from '../lib/supabase.js';
import { friendlyAuthError, validateEmail } from '../lib/validation.js';
import { Field, FormMessage } from './Field.jsx';

/** UC2 Password reset flow (Thrity Golzari), step 1: request a reset link by email. */
export default function ResetPasswordPage() {
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [serverError, setServerError] = useState('');
  const [sentTo, setSentTo] = useState('');
  const [sending, setSending] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError('');
    const msg = validateEmail(email);
    setError(msg);
    if (msg) return;

    setSending(true);
    const { error: authError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: redirectTo('/update-password'),
    });
    setSending(false);
    if (authError) {
      setServerError(friendlyAuthError(authError));
      return;
    }
    // Same message whether or not the address has an account, so the form can't be used to
    // find out who is registered.
    setSentTo(email.trim());
  }

  return (
    <main className="page auth">
      <header className="auth-header">
        <span className="logo" aria-hidden="true">🔑</span>
        <h1>Reset your password</h1>
        <p className="muted">We’ll email you a link to choose a new password.</p>
      </header>

      {sentTo ? (
        <section className="card">
          <FormMessage kind="success">
            If an account exists for <strong>{sentTo}</strong>, a reset link is on its way. It expires in one hour.
          </FormMessage>
          <p className="hint">Didn’t get it? Check your spam folder, or wait a minute and send another.</p>
          <button type="button" className="btn secondary" onClick={() => setSentTo('')}>
            Send another link
          </button>
        </section>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="card">
          <FormMessage>{location.state?.reason || serverError}</FormMessage>
          <Field
            id="email"
            label="Email"
            type="email"
            autoComplete="email"
            inputMode="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={error}
          />
          <button type="submit" className="btn primary" disabled={sending}>
            {sending ? 'Sending…' : 'Send reset link'}
          </button>
        </form>
      )}

      <p className="center">
        <Link to="/login">Back to log in</Link>
      </p>
    </main>
  );
}
