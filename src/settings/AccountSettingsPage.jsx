import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthProvider.jsx';
import { Field, FormMessage } from '../auth/Field.jsx';
import { redirectTo, supabase } from '../lib/supabase.js';
import { friendlyAuthError, validateDisplayName, validateEmail } from '../lib/validation.js';

/**
 * UC9 Account settings and verification.
 * Daksha Arvind: display name, email change + verification status.
 * Thrity Golzari: password change section (see placeholder below).
 */
export default function AccountSettingsPage() {
  const { user, profile, refreshProfile, signOut } = useAuth();

  return (
    <main className="page settings">
      <p>
        <Link to="/">← Back</Link>
      </p>
      <h1>Account settings</h1>
      <VerificationStatus user={user} />
      <DisplayNameForm userId={user.id} current={profile?.display_name ?? ''} onSaved={refreshProfile} />
      <EmailForm user={user} />
      <section className="card">
        <h2>Password</h2>
        {/* Password change belongs to Thrity Golzari's share of UC9 / UC2. */}
        <p className="muted">Changing your password is coming soon.</p>
      </section>
      <section className="card">
        <h2>Onboarding answers</h2>
        <p className="muted">
          {profile?.location_label} · {profile?.skill_level}
        </p>
        <Link className="btn secondary" to="/onboarding">
          Update location or skill level
        </Link>
      </section>
      <button type="button" className="btn secondary" onClick={signOut}>
        Log out
      </button>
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
