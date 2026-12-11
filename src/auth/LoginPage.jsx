import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase.js';
import { friendlyAuthError, validateEmail } from '../lib/validation.js';
import { Field, FormMessage } from './Field.jsx';

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [needsVerification, setNeedsVerification] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError('');
    setNeedsVerification(false);

    const nextErrors = {};
    const emailError = validateEmail(email);
    if (emailError) nextErrors.email = emailError;
    if (!password) nextErrors.password = 'Enter your password.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setSubmitting(true);
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setSubmitting(false);

    if (error) {
      setServerError(friendlyAuthError(error));
      setNeedsVerification(/email not confirmed/i.test(error.message ?? ''));
      return;
    }
    // RequireAuth sends the user on to onboarding if they haven't finished it.
    navigate(location.state?.from ?? '/', { replace: true });
  }

  return (
    <main className="page auth">
      <header className="auth-header">
        <span className="logo" aria-hidden="true">🌱</span>
        <h1>Welcome back</h1>
        <p className="muted">Log in to see your garden.</p>
      </header>

      <form onSubmit={handleSubmit} noValidate className="card">
        <FormMessage kind="success">{location.state?.notice}</FormMessage>
        <FormMessage>
          {serverError}
          {needsVerification && (
            <>
              {' '}
              <Link to="/check-email" state={{ email: email.trim() }}>
                Resend the link
              </Link>
            </>
          )}
        </FormMessage>
        <Field
          id="email"
          label="Email"
          type="email"
          autoComplete="email"
          inputMode="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errors.email}
        />
        <Field
          id="password"
          label="Password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.password}
        />
        <p className="right">
          {/* UC2 Password reset flow (Thrity Golzari) */}
          <Link to="/reset-password">Forgot password?</Link>
        </p>
        <button type="submit" className="btn primary" disabled={submitting}>
          {submitting ? 'Logging in…' : 'Log in'}
        </button>
      </form>

      <p className="center">
        New here? <Link to="/register">Create an account</Link>
      </p>
    </main>
  );
}
