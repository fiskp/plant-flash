import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthProvider.jsx';
import { Field, FormMessage } from '../auth/Field.jsx';
import { requestDeviceLocation } from '../lib/geo.js';
import { supabase } from '../lib/supabase.js';
import { SKILL_LEVELS } from '../lib/validation.js';
import {
  GARDEN_TYPES,
  RESET_PROFILE_UPDATE,
  UNITS,
  formatHour,
  formToProfileUpdate,
  profileToForm,
  validateProfileForm,
} from './profileForm.js';

const HOURS = Array.from({ length: 24 }, (_, h) => h);

/** UC7 User profile and preferences (Thrity Golzari 76%, Brian Gomez Garcia 24%). */
export default function ProfilePage() {
  const { profile, refreshProfile } = useAuth();
  const [editing, setEditing] = useState(false);
  const [notice, setNotice] = useState('');

  return (
    <main className="page">
      <p>
        <Link to="/settings">← Settings</Link>
      </p>
      <h1>Profile and preferences</h1>
      <FormMessage kind="success">{notice}</FormMessage>
      {editing ? (
        <ProfileForm
          profile={profile}
          onCancel={() => setEditing(false)}
          onSaved={async () => {
            await refreshProfile();
            setEditing(false);
            setNotice('Profile saved.');
          }}
        />
      ) : (
        <ProfileView
          profile={profile}
          onEdit={() => {
            setNotice('');
            setEditing(true);
          }}
        />
      )}
      <DangerZone />
    </main>
  );
}

function ProfileView({ profile, onEdit }) {
  const form = profileToForm(profile);
  const skill = SKILL_LEVELS.find((s) => s.value === form.skillLevel);
  const units = UNITS.find((u) => u.value === form.units);
  const gardens = GARDEN_TYPES.filter((g) => form.gardenTypes.includes(g.value)).map((g) => g.label);
  const rows = [
    ['Name', form.displayName],
    ['Location', form.locationLabel],
    ['Skill level', skill?.label],
    ['Where you garden', gardens.join(', ') || 'Not set'],
    ['Units', units?.label],
    ['Care reminders', form.careReminders ? `On, daily at ${formatHour(form.reminderHour)}` : 'Off'],
  ];

  return (
    <section className="card" aria-labelledby="profile-heading">
      <h2 id="profile-heading">Your profile</h2>
      <dl className="details">
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value || '—'}</dd>
          </div>
        ))}
      </dl>
      <button type="button" className="btn primary" onClick={onEdit}>
        Edit profile
      </button>
    </section>
  );
}

function ProfileForm({ profile, onCancel, onSaved }) {
  const { user } = useAuth();
  const [form, setForm] = useState(() => profileToForm(profile));
  const [errors, setErrors] = useState({});
  const [geoStatus, setGeoStatus] = useState('');
  const [saveError, setSaveError] = useState('');
  const [saving, setSaving] = useState(false);
  const set = (patch) => setForm((f) => ({ ...f, ...patch }));

  async function useDeviceLocation() {
    setGeoStatus('Finding your location…');
    try {
      set(await requestDeviceLocation());
      setGeoStatus('Location added. Your coordinates are saved rounded to about 1 km.');
    } catch (err) {
      setGeoStatus(err.message);
    }
  }

  function toggleGarden(value) {
    set({ gardenTypes: form.gardenTypes.includes(value) ? form.gardenTypes.filter((g) => g !== value) : [...form.gardenTypes, value] });
  }

  async function save(e) {
    e.preventDefault();
    setSaveError('');
    const nextErrors = validateProfileForm(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setSaving(true);
    const update = formToProfileUpdate(form);
    const { error } = await supabase.from('profiles').update(update).eq('id', user.id);
    if (!error && update.display_name !== profile?.display_name) {
      await supabase.auth.updateUser({ data: { display_name: update.display_name } });
    }
    setSaving(false);
    if (error) {
      setSaveError(`We couldn't save your profile: ${error.message}`);
      return;
    }
    await onSaved();
  }

  return (
    <form className="card" onSubmit={save} noValidate aria-labelledby="edit-heading">
      <h2 id="edit-heading">Edit profile</h2>
      <FormMessage>{saveError}</FormMessage>
      <Field
        id="displayName"
        label="Name"
        autoComplete="name"
        value={form.displayName}
        onChange={(e) => set({ displayName: e.target.value })}
        error={errors.displayName}
      />
      <Field
        id="locationLabel"
        label="City or ZIP code"
        autoComplete="postal-code"
        value={form.locationLabel}
        // A typed location replaces any device coordinates, which would no longer match it.
        onChange={(e) => set({ locationLabel: e.target.value, latitude: null, longitude: null })}
        error={errors.locationLabel}
      />
      <button type="button" className="btn link" onClick={useDeviceLocation}>
        📍 Use my current location
      </button>
      {geoStatus && (
        <p className="hint" role="status">
          {geoStatus}
        </p>
      )}

      <fieldset>
        <legend>Skill level</legend>
        {SKILL_LEVELS.map((s) => (
          <label key={s.value} className={`choice ${form.skillLevel === s.value ? 'selected' : ''}`}>
            <input type="radio" name="skillLevel" checked={form.skillLevel === s.value} onChange={() => set({ skillLevel: s.value })} />
            <span>
              <strong>{s.label}</strong>
              <span className="hint">{s.hint}</span>
            </span>
          </label>
        ))}
        {errors.skillLevel && (
          <p className="error" role="alert">
            {errors.skillLevel}
          </p>
        )}
      </fieldset>

      <fieldset>
        <legend>Where do you garden?</legend>
        {GARDEN_TYPES.map((g) => (
          <label key={g.value} className="check">
            <input type="checkbox" checked={form.gardenTypes.includes(g.value)} onChange={() => toggleGarden(g.value)} />
            {g.label}
          </label>
        ))}
      </fieldset>

      <fieldset>
        <legend>Units</legend>
        {UNITS.map((u) => (
          <label key={u.value} className={`choice ${form.units === u.value ? 'selected' : ''}`}>
            <input type="radio" name="units" checked={form.units === u.value} onChange={() => set({ units: u.value })} />
            <span>
              <strong>{u.label}</strong>
              <span className="hint">{u.hint}</span>
            </span>
          </label>
        ))}
      </fieldset>

      <fieldset>
        <legend>Care reminders</legend>
        <label className="check">
          <input type="checkbox" checked={form.careReminders} onChange={(e) => set({ careReminders: e.target.checked })} />
          Remind me when plants need care
        </label>
        {form.careReminders && (
          <div className="field">
            <label htmlFor="reminderHour">Reminder time</label>
            <select id="reminderHour" value={form.reminderHour} onChange={(e) => set({ reminderHour: Number(e.target.value) })}>
              {HOURS.map((h) => (
                <option key={h} value={h}>
                  {formatHour(h)}
                </option>
              ))}
            </select>
          </div>
        )}
      </fieldset>

      <div className="wizard-nav">
        <button type="button" className="btn secondary" onClick={onCancel} disabled={saving}>
          Cancel
        </button>
        <button type="submit" className="btn primary" disabled={saving}>
          {saving ? 'Saving…' : 'Save profile'}
        </button>
      </div>
    </form>
  );
}

function DangerZone() {
  const navigate = useNavigate();
  const { user, refreshProfile } = useAuth();
  const [confirming, setConfirming] = useState('');
  const [typed, setTyped] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  function start(kind) {
    setConfirming(kind);
    setTyped('');
    setError('');
  }

  async function resetProfile() {
    setBusy(true);
    const { error: dbError } = await supabase.from('profiles').update(RESET_PROFILE_UPDATE).eq('id', user.id);
    if (dbError) {
      setBusy(false);
      setError(`Could not reset your profile: ${dbError.message}`);
      return;
    }
    await refreshProfile();
    navigate('/onboarding', { replace: true });
  }

  async function deleteAccount(e) {
    e.preventDefault();
    if (typed !== 'DELETE') {
      setError('Type DELETE in capital letters to confirm.');
      return;
    }
    setBusy(true);
    const { error: rpcError } = await supabase.rpc('delete_own_account');
    if (rpcError) {
      setBusy(false);
      setError(`Could not delete your account: ${rpcError.message}`);
      return;
    }
    // The account is gone server-side; clear the local session.
    await supabase.auth.signOut({ scope: 'local' });
    navigate('/login', { replace: true, state: { notice: 'Your account and garden data have been deleted.' } });
  }

  return (
    <section className="card danger" aria-labelledby="danger-heading">
      <h2 id="danger-heading">Reset or delete</h2>
      <FormMessage>{error}</FormMessage>

      {confirming === 'reset' ? (
        <div className="confirm">
          <p>Clear your location, skill level and garden types and go through onboarding again? Your plants are kept.</p>
          <div className="wizard-nav">
            <button type="button" className="btn secondary" onClick={() => start('')} disabled={busy}>
              Cancel
            </button>
            <button type="button" className="btn danger" onClick={resetProfile} disabled={busy}>
              {busy ? 'Resetting…' : 'Reset profile'}
            </button>
          </div>
        </div>
      ) : confirming === 'delete' ? (
        <form className="confirm" onSubmit={deleteAccount} noValidate>
          <p>
            This permanently deletes your account, profile, plants and care history. <strong>It can’t be undone.</strong>
          </p>
          <Field id="confirmDelete" label="Type DELETE to confirm" autoComplete="off" value={typed} onChange={(e) => setTyped(e.target.value)} />
          <div className="wizard-nav">
            <button type="button" className="btn secondary" onClick={() => start('')} disabled={busy}>
              Cancel
            </button>
            <button type="submit" className="btn danger" disabled={busy}>
              {busy ? 'Deleting…' : 'Delete my account'}
            </button>
          </div>
        </form>
      ) : (
        <>
          <button type="button" className="btn secondary" onClick={() => start('reset')}>
            Reset profile and redo onboarding
          </button>
          <button type="button" className="btn danger-outline" onClick={() => start('delete')}>
            Delete account
          </button>
        </>
      )}
    </section>
  );
}
