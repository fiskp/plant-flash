import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { redirectTo, supabase } from '../lib/supabase.js';
import {
  friendlyAuthError,
  validateDisplayName,
  validateEmail,
  validatePassword,
  validatePasswordConfirm,
} from '../lib/validation.js';
import { Field, FormMessage } from './Field.jsx';

export function validateRegistration({ displayName, email, password, confirm }) {
  const errors = {
    displayName: validateDisplayName(displayName),
    email: validateEmail(email),
    password: validatePassword(password),
    confirm: validatePasswordConfirm(password, confirm),
  };
  return Object.fromEntries(Object.entries(errors).filter(([, msg]) => msg));
}

export default function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ displayName: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const update = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError('');
    const nextErrors = validateRegistration(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setSubmitting(true);
    const email = form.email.trim();
    const { data, error } = await supabase.auth.signUp({
      email,
      password: form.password,
      options: {
        data: { display_name: form.displayName.trim() },
        emailRedirectTo: redirectTo('/onboarding'),
      },
    });
    setSubmitting(false);

    if (error) {
      setServerError(friendlyAuthError(error));
      return;
    }
    // With email confirmation on, Supabase returns no session until the link is clicked.
    // It also returns a user with no identities when the email is already registered.
    if (data.user && data.user.identities?.length === 0) {
      setServerError(friendlyAuthError({ message: 'already registered' }));
      return;
    }
    if (data.session) navigate('/onboarding', { replace: true });
    else navigate('/check-email', { replace: true, state: { email } });
  }

  return (
    <main className="page auth">
      <header className="auth-header">
        <span className="logo" aria-hidden="true">🌱</span>
        <h1>Create your account</h1>
        <p className="muted">Track your plants and get care reminders.</p>
      </header>

      <form onSubmit={handleSubmit} noValidate className="card">
        <FormMessage>{serverError}</FormMessage>
        <Field
          id="displayName"
          label="Name"
          autoComplete="name"
          value={form.displayName}
          onChange={update('displayName')}
          error={errors.displayName}
        />
        <Field
          id="email"
          label="Email"
          type="email"
          autoComplete="email"
          inputMode="email"
          value={form.email}
          onChange={update('email')}
          error={errors.email}
        />
        <Field
          id="password"
          label="Password"
          type="password"
          autoComplete="new-password"
          hint="At least 8 characters, with a letter and a number."
          value={form.password}
          onChange={update('password')}
          error={errors.password}
        />
        <Field
          id="confirm"
          label="Confirm password"
          type="password"
          autoComplete="new-password"
          value={form.confirm}
          onChange={update('confirm')}
          error={errors.confirm}
        />
        <button type="submit" className="btn primary" disabled={submitting}>
          {submitting ? 'Creating account…' : 'Create account'}
        </button>
      </form>

      <p className="center">
        Already have an account? <Link to="/login">Log in</Link>
      </p>
    </main>
  );
}
