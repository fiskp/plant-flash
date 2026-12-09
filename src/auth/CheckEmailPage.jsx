import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { redirectTo, supabase } from '../lib/supabase.js';
import { friendlyAuthError, validateEmail } from '../lib/validation.js';
import { Field, FormMessage } from './Field.jsx';

/** Shown after registration while the user confirms their email address. */
export default function CheckEmailPage() {
  const location = useLocation();
  const [email, setEmail] = useState(location.state?.email ?? '');
  const [status, setStatus] = useState({ kind: '', text: '' });
  const [sending, setSending] = useState(false);

  async function resend(e) {
    e.preventDefault();
    const emailError = validateEmail(email);
    if (emailError) {
      setStatus({ kind: 'error', text: emailError });
      return;
    }
    setSending(true);
    const { error } = await supabase.auth.resend({
      type: 'signup',
      email: email.trim(),
      options: { emailRedirectTo: redirectTo('/onboarding') },
    });
    setSending(false);
    setStatus(
      error
        ? { kind: 'error', text: friendlyAuthError(error) }
        : { kind: 'success', text: 'We sent a new verification link. It can take a minute to arrive.' },
    );
  }

  return (
    <main className="page auth">
      <header className="auth-header">
        <span className="logo" aria-hidden="true">📬</span>
        <h1>Check your email</h1>
        <p className="muted">
          We sent a verification link{location.state?.email ? ` to ${location.state.email}` : ''}. Open it on this
          device to finish setting up your account.
        </p>
      </header>

      <form onSubmit={resend} noValidate className="card">
        <FormMessage kind={status.kind}>{status.text}</FormMessage>
        <Field
          id="email"
          label="Didn't get it? Resend to"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <button type="submit" className="btn secondary" disabled={sending}>
          {sending ? 'Sending…' : 'Resend verification email'}
        </button>
      </form>

      <p className="center">
        Already verified? <Link to="/login">Log in</Link>
      </p>
    </main>
  );
}
