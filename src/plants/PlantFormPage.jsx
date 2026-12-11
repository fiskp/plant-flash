import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Field, FormMessage } from '../auth/Field.jsx';
import NotFoundPage from '../pages/NotFoundPage.jsx';
import { fetchPlant, savePlant } from './api.js';
import { CARE_TYPES, GROWTH_STAGES, emptyPlantForm, plantToForm, todayISO, validatePlantForm } from './care.js';
import { ErrorCard, LoadingCard } from './components.jsx';

/** UC8: add a plant (/plants/new) or edit one (/plants/:id/edit), including its care schedule. */
export default function PlantFormPage() {
  const { id } = useParams();
  const [state, setState] = useState(() => (id ? { loading: true } : { loading: false, form: emptyPlantForm(), schedules: [] }));

  useEffect(() => {
    if (!id) return;
    let active = true;
    fetchPlant(id)
      .then((data) => {
        if (!active) return;
        setState(data ? { loading: false, form: plantToForm(data.plant, data.schedules), schedules: data.schedules } : { loading: false, missing: true });
      })
      .catch((err) => active && setState({ loading: false, error: err.message }));
    return () => {
      active = false;
    };
  }, [id]);

  if (state.missing) return <NotFoundPage />;
  return (
    <main className="page">
      <p>
        <Link to={id ? `/plants/${id}` : '/plants'}>← {id ? 'Plant' : 'My plants'}</Link>
      </p>
      <h1>{id ? 'Edit plant' : 'Add a plant'}</h1>
      {state.loading ? (
        <LoadingCard text="Loading plant…" />
      ) : state.error ? (
        <ErrorCard message={state.error} />
      ) : (
        <PlantForm id={id} initial={state.form} existingSchedules={state.schedules} />
      )}
    </main>
  );
}

function PlantForm({ id, initial, existingSchedules }) {
  const navigate = useNavigate();
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState({});
  const [saveError, setSaveError] = useState('');
  const [saving, setSaving] = useState(false);
  const set = (patch) => setForm((f) => ({ ...f, ...patch }));
  const setSchedule = (type, patch) =>
    setForm((f) => ({ ...f, schedules: { ...f.schedules, [type]: { ...f.schedules[type], ...patch } } }));

  async function save(e) {
    e.preventDefault();
    setSaveError('');
    const nextErrors = validatePlantForm(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setSaving(true);
    try {
      const plantId = await savePlant(id ?? null, form, existingSchedules);
      navigate(`/plants/${plantId}`, { replace: true });
    } catch (err) {
      setSaving(false);
      setSaveError(`We couldn’t save this plant: ${err.message}`);
    }
  }

  return (
    <form className="card" onSubmit={save} noValidate>
      <FormMessage>{saveError}</FormMessage>
      <Field id="name" label="Name" placeholder="e.g. Kitchen basil" value={form.name} onChange={(e) => set({ name: e.target.value })} error={errors.name} />
      <Field id="species" label="Species (optional)" placeholder="e.g. Ocimum basilicum" value={form.species} onChange={(e) => set({ species: e.target.value })} error={errors.species} />
      <Field
        id="gardenLocation"
        label="Where is it? (optional)"
        placeholder="e.g. Balcony, back bed"
        value={form.gardenLocation}
        onChange={(e) => set({ gardenLocation: e.target.value })}
        error={errors.gardenLocation}
      />
      <Field id="plantedOn" label="Planted on (optional)" type="date" max={todayISO()} value={form.plantedOn} onChange={(e) => set({ plantedOn: e.target.value })} error={errors.plantedOn} />
      <div className="field">
        <label htmlFor="growthStage">Growth stage</label>
        <select id="growthStage" value={form.growthStage} onChange={(e) => set({ growthStage: e.target.value })}>
          {GROWTH_STAGES.map((s) => (
            <option key={s.value} value={s.value}>
              {s.icon} {s.label}
            </option>
          ))}
        </select>
      </div>

      <fieldset>
        <legend>Care schedule</legend>
        <p className="hint">Pick the care this plant needs and how often.</p>
        {CARE_TYPES.map((c) => {
          const s = form.schedules[c.value];
          const errorId = `schedule-${c.value}`;
          return (
            <div key={c.value} className="schedule-row">
              <label className="check">
                <input type="checkbox" checked={s.enabled} onChange={(e) => setSchedule(c.value, { enabled: e.target.checked })} />
                <span aria-hidden="true">{c.icon}</span> {c.label}
              </label>
              {s.enabled && (
                <label className="interval">
                  every
                  <input
                    type="number"
                    inputMode="numeric"
                    min="1"
                    max="365"
                    value={s.intervalDays}
                    aria-label={`${c.label} every how many days`}
                    aria-invalid={Boolean(errors[errorId])}
                    aria-describedby={errors[errorId] ? `${errorId}-error` : undefined}
                    onChange={(e) => setSchedule(c.value, { intervalDays: e.target.value })}
                  />
                  days
                </label>
              )}
              {errors[errorId] && (
                <p id={`${errorId}-error`} className="error" role="alert">
                  {errors[errorId]}
                </p>
              )}
            </div>
          );
        })}
      </fieldset>

      <div className="field">
        <label htmlFor="notes">Notes (optional)</label>
        <textarea id="notes" rows={3} value={form.notes} onChange={(e) => set({ notes: e.target.value })} aria-invalid={Boolean(errors.notes)} />
        {errors.notes && (
          <p className="error" role="alert">
            {errors.notes}
          </p>
        )}
      </div>

      <button type="submit" className="btn primary" disabled={saving}>
        {saving ? 'Saving…' : id ? 'Save changes' : 'Add plant'}
      </button>
    </form>
  );
}
