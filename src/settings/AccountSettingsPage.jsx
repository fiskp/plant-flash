import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthProvider.jsx';
import { Field, FormMessage } from '../auth/Field.jsx';
import { redirectTo, supabase } from '../lib/supabase.js';
import NewPasswordFields from '../auth/NewPasswordFields.jsx';
import { friendlyAuthError, validateDisplayName, validateEmail, validateNewPassword } from '../lib/validation.js';

/**
 * UC9 Account settings and verification.
 * Daksha Arvind: display name, email change + verification status.
 * Thrity Golzari: password change (PasswordForm).
 */
export default function AccountSettingsPage() {
  const { user, profile, refreshProfile } = useAuth();

  return (
    <main className="page settings">
      <p>
        <Link to="/settings">← Settings</Link>
      </p>
      <h1>Account settings</h1>
      <VerificationStatus user={user} />
      <DisplayNameForm userId={user.id} current={profile?.display_name ?? ''} onSaved={refreshProfile} />
      <EmailForm user={user} />
      <PasswordForm email={user.email} />
      <section className="card">
        <h2>Onboarding answers</h2>
        <p className="muted">
          {profile?.location_label} · {profile?.skill_level}
        </p>
        <Link className="btn secondary" to="/onboarding">
          Update location or skill level
        </Link>
      </section>
    </main>
  );
}

function VerificationStatus({ user }) {
  const verified = Boolean(user.email_confirmed_at);
  return (
    <section className="card">
      <h2>Email verification</h2>
      <p>
        <span className={`badge ${verified ? 'ok' : 'warn'}`}>{verified ? 'Verified' : 'Not verified'}</span>{' '}
        {user.email}
      </p>
      {user.new_email && (
        <p className="hint">
          Waiting for you to confirm <strong>{user.new_email}</strong>. Check both inboxes for confirmation links.
        </p>
      )}
    </section>
  );
}

function DisplayNameForm({ userId, current, onSaved }) {
  const [name, setName] = useState(current);
  const [error, setError] = useState('');
  const [status, setStatus] = useState({ kind: '', text: '' });
  const [saving, setSaving] = useState(false);

  async function save(e) {
    e.preventDefault();
    const msg = validateDisplayName(name);
    setError(msg);
    setStatus({ kind: '', text: '' });
    if (msg) return;

    setSaving(true);
    const trimmed = name.trim();
    const { error: dbError } = await supabase.from('profiles').update({ display_name: trimmed }).eq('id', userId);
    if (!dbError) await supabase.auth.updateUser({ data: { display_name: trimmed } });
    setSaving(false);
    if (dbError) {
      setStatus({ kind: 'error', text: `Could not save your name: ${dbError.message}` });
      return;
    }
    await onSaved();
    setStatus({ kind: 'success', text: 'Name updated.' });
  }

  return (
    <form className="card" onSubmit={save} noValidate>
      <h2>Name</h2>
      <FormMessage kind={status.kind}>{status.text}</FormMessage>
      <Field id="displayName" label="Display name" value={name} onChange={(e) => setName(e.target.value)} error={error} />
      <button type="submit" className="btn primary" disabled={saving || name.trim() === current}>
        {saving ? 'Saving…' : 'Save name'}
      </button>
    </form>
  );
}

function EmailForm({ user }) {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [status, setStatus] = useState({ kind: '', text: '' });
  const [saving, setSaving] = useState(false);

  async function save(e) {
    e.preventDefault();
    setStatus({ kind: '', text: '' });
    let msg = validateEmail(email);
    if (!msg && email.trim().toLowerCase() === user.email?.toLowerCase()) msg = 'That is already your current email.';
    setError(msg);
    if (msg) return;

    setSaving(true);
    const { error: authError } = await supabase.auth.updateUser(
      { email: email.trim() },
      { emailRedirectTo: redirectTo('/settings/account') },
    );
    setSaving(false);
    if (authError) {
      setStatus({ kind: 'error', text: friendlyAuthError(authError) });
      return;
    }
    setEmail('');
    setStatus({
      kind: 'success',
      text: 'Check your inbox. Your email changes after you click the confirmation link we sent.',
    });
  }

  return (
    <form className="card" onSubmit={save} noValidate>
      <h2>Change email</h2>
      <FormMessage kind={status.kind}>{status.text}</FormMessage>
      <Field
        id="newEmail"
        label="New email address"
        type="email"
        autoComplete="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        error={error}
      />
      <button type="submit" className="btn primary" disabled={saving}>
        {saving ? 'Sending link…' : 'Send verification link'}
      </button>
    </form>
  );
}

/** UC9, Thrity Golzari's share: change password after confirming the current one. */
function PasswordForm({ email }) {
  const empty = { current: '', password: '', confirm: '' };
  const [values, setValues] = useState(empty);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ kind: '', text: '' });
  const [saving, setSaving] = useState(false);
  const set = (patch) => setValues((v) => ({ ...v, ...patch }));

  async function save(e) {
    e.preventDefault();
    setStatus({ kind: '', text: '' });
    const nextErrors = validateNewPassword(values);
    if (!values.current) nextErrors.current = 'Enter your current password.';
    else if (values.current === values.password) nextErrors.password = 'Choose a password different from your current one.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setSaving(true);
    // Re-check the current password so an unattended signed-in device can't change it.
    const { error: checkError } = await supabase.auth.signInWithPassword({ email, password: values.current });
    if (checkError) {
      setSaving(false);
      const wrong = /invalid login credentials/i.test(checkError.message ?? '');
      if (wrong) setErrors({ current: 'That is not your current password.' });
      else setStatus({ kind: 'error', text: friendlyAuthError(checkError) });
      return;
    }
    const { error } = await supabase.auth.updateUser({ password: values.password });
    setSaving(false);
    if (error) {
      setStatus({ kind: 'error', text: friendlyAuthError(error) });
      return;
    }
    setValues(empty);
    setStatus({ kind: 'success', text: 'Password changed. Use your new password next time you log in.' });
  }

  return (
    <form className="card" onSubmit={save} noValidate>
      <h2>Change password</h2>
      <FormMessage kind={status.kind}>{status.text}</FormMessage>
      <Field
        id="currentPassword"
        label="Current password"
        type="password"
        autoComplete="current-password"
        value={values.current}
        onChange={(e) => set({ current: e.target.value })}
        error={errors.current}
      />
      <NewPasswordFields idPrefix="new" values={values} errors={errors} onChange={set} />
      <p className="hint">
        Forgot your current password? <Link to="/reset-password">Reset it by email</Link>.
      </p>
      <button type="submit" className="btn primary" disabled={saving}>
        {saving ? 'Saving…' : 'Change password'}
      </button>
    </form>
  );
}
