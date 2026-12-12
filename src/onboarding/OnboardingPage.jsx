import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthProvider.jsx';
import { Field, FormMessage } from '../auth/Field.jsx';
import { supabase } from '../lib/supabase.js';
import { SKILL_LEVELS } from '../lib/validation.js';
import { STEPS, answersFromProfile, roundCoord, toProfileRow, validateStep } from './onboardingData.js';

export default function OnboardingPage() {
  const navigate = useNavigate();
  const { user, profile, refreshProfile } = useAuth();
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState(() => answersFromProfile(profile));
  const [errors, setErrors] = useState({});
  const [geoStatus, setGeoStatus] = useState('');
  const [saveError, setSaveError] = useState('');
  const [saving, setSaving] = useState(false);

  const step = STEPS[stepIndex];
  const name = profile?.display_name || user?.user_metadata?.display_name;
  const set = (patch) => setAnswers((a) => ({ ...a, ...patch }));

  function next() {
    const stepErrors = validateStep(step, answers);
    setErrors(stepErrors);
    if (Object.keys(stepErrors).length === 0) setStepIndex((i) => i + 1);
  }

  function back() {
    setErrors({});
    setStepIndex((i) => Math.max(0, i - 1));
  }

  function useDeviceLocation() {
    if (!('geolocation' in navigator)) {
      setGeoStatus('Your browser cannot share location. Type your city or ZIP code instead.');
      return;
    }
    setGeoStatus('Finding your location…');
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        set({ latitude: coords.latitude, longitude: coords.longitude });
        setGeoStatus('Location added. Your coordinates are saved rounded to about 1 km.');
      },
      () => setGeoStatus('We could not get your location. Type your city or ZIP code instead.'),
      { enableHighAccuracy: false, timeout: 10000 },
    );
  }

  async function save() {
    const allErrors = validateStep('review', answers);
    setErrors(allErrors);
    if (Object.keys(allErrors).length) return;

    setSaving(true);
    setSaveError('');
    const { error } = await supabase.from('profiles').upsert(toProfileRow(user.id, answers));
    if (error) {
      setSaving(false);
      setSaveError(`We couldn't save your answers: ${error.message}`);
      return;
    }
    await refreshProfile();
    setSaving(false);
    navigate('/', { replace: true });
  }

  const skill = SKILL_LEVELS.find((s) => s.value === answers.skillLevel);

  return (
    <main className="page onboarding">
      <header>
        <p className="step-count" aria-live="polite">
          Step {stepIndex + 1} of {STEPS.length}
        </p>
        <div className="progress" aria-hidden="true">
          <span style={{ width: `${((stepIndex + 1) / STEPS.length) * 100}%` }} />
        </div>
      </header>

      {step === 'location' && (
        <section className="card">
          <h1>{name ? `Hi ${name}! Where do you garden?` : 'Where do you garden?'}</h1>
          <p className="muted">Your location lets us match plant care and watering advice to your local climate.</p>
          <Field
            id="locationLabel"
            label="City or ZIP code"
            autoComplete="postal-code"
            placeholder="e.g. Long Beach, CA or 90840"
            value={answers.locationLabel}
            onChange={(e) => set({ locationLabel: e.target.value })}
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
        </section>
      )}

      {step === 'skill' && (
        <section className="card">
          <h1>How experienced are you?</h1>
          <p className="muted">We'll adjust how much detail our tips include.</p>
          <fieldset aria-describedby={errors.skillLevel ? 'skill-error' : undefined}>
            <legend className="sr-only">Gardening skill level</legend>
            {SKILL_LEVELS.map((s) => (
              <label key={s.value} className={`choice ${answers.skillLevel === s.value ? 'selected' : ''}`}>
                <input
                  type="radio"
                  name="skillLevel"
                  value={s.value}
                  checked={answers.skillLevel === s.value}
                  onChange={() => set({ skillLevel: s.value })}
                />
                <span>
                  <strong>{s.label}</strong>
                  <span className="hint">{s.hint}</span>
                </span>
              </label>
            ))}
          </fieldset>
          {errors.skillLevel && (
            <p id="skill-error" className="error" role="alert">
              {errors.skillLevel}
            </p>
          )}
        </section>
      )}

      {step === 'review' && (
        <section className="card">
          <h1>Everything look right?</h1>
          <FormMessage>{saveError}</FormMessage>
          <dl className="summary">
            <div>
              <dt>Location</dt>
              <dd>
                {answers.locationLabel}
                {answers.latitude != null && (
                  <span className="hint">
                    {' '}
                    ({roundCoord(answers.latitude)}, {roundCoord(answers.longitude)})
                  </span>
                )}
              </dd>
              <button type="button" className="btn link" onClick={() => setStepIndex(0)}>
                Edit
              </button>
            </div>
            <div>
              <dt>Skill level</dt>
              <dd>{skill?.label}</dd>
              <button type="button" className="btn link" onClick={() => setStepIndex(1)}>
                Edit
              </button>
            </div>
          </dl>
        </section>
      )}

      <nav className="wizard-nav">
        {stepIndex > 0 && (
          <button type="button" className="btn secondary" onClick={back} disabled={saving}>
            Back
          </button>
        )}
        {step !== 'review' ? (
          <button type="button" className="btn primary" onClick={next}>
            Continue
          </button>
        ) : (
          <button type="button" className="btn primary" onClick={save} disabled={saving}>
            {saving ? 'Saving…' : 'Finish setup'}
          </button>
        )}
      </nav>
    </main>
  );
}
