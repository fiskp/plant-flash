import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { FormMessage } from '../auth/Field.jsx';
import NotFoundPage from '../pages/NotFoundPage.jsx';
import { deletePlant, fetchPlant, logCare, updateGrowthStage } from './api.js';
import { CARE_TYPES, buildCareTasks, careType, growthStage, nextStage } from './care.js';
import { CareTaskRow, ErrorCard, LoadingCard } from './components.jsx';

const dateFmt = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' });
const dateTimeFmt = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' });

/** UC8: one plant's details, growth stage, care schedule and care history. */
export default function PlantDetailPage() {
  const { id } = useParams();
  const [state, setState] = useState({ loading: true });

  const reload = useCallback(async () => {
    try {
      const data = await fetchPlant(id);
      setState(data ? { loading: false, ...data } : { loading: false, missing: true });
    } catch (err) {
      setState({ loading: false, error: err.message });
    }
  }, [id]);

  useEffect(() => {
    reload();
  }, [reload]);

  if (state.missing) return <NotFoundPage />;
  return (
    <main className="page">
      <p>
        <Link to="/plants">← My plants</Link>
      </p>
      {state.loading ? (
        <LoadingCard text="Loading plant…" />
      ) : state.error ? (
        <ErrorCard message={state.error} onRetry={reload} />
      ) : (
        <PlantDetail {...state} reload={reload} />
      )}
    </main>
  );
}

function PlantDetail({ plant, schedules, events, reload }) {
  const stage = growthStage(plant.growth_stage);
  const tasks = buildCareTasks([plant], schedules, events);
  const details = [
    ['Species', plant.species],
    ['Location', plant.garden_location],
    ['Planted', plant.planted_on && dateFmt.format(new Date(`${plant.planted_on}T00:00`))],
    ['Notes', plant.notes],
  ].filter(([, v]) => v);

  return (
    <>
      <header>
        <h1>
          <span aria-hidden="true">{stage.icon}</span> {plant.name}
        </h1>
        <p className="muted">{stage.label}</p>
      </header>

      {details.length > 0 && (
        <section className="card">
          <dl className="details">
            {details.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      <GrowthStage plant={plant} onChanged={reload} />

      <section className="card" aria-labelledby="schedule-heading">
        <h2 id="schedule-heading">Care schedule</h2>
        {tasks.length ? (
          <ul className="tasks">
            {tasks.map((t) => (
              <CareTaskRow key={t.id} task={t} onDone={reload} showPlant={false} />
            ))}
          </ul>
        ) : (
          <p className="muted">No care scheduled. Edit the plant to add watering or feeding.</p>
        )}
      </section>

      <CareLog plant={plant} events={events} onLogged={reload} />

      <PlantActions plant={plant} />
    </>
  );
}

function GrowthStage({ plant, onChanged }) {
  const next = nextStage(plant.growth_stage);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function change(value) {
    setBusy(true);
    setError('');
    try {
      await updateGrowthStage(plant.id, value);
      await onChanged();
    } catch (err) {
      setError(`Couldn’t update the stage: ${err.message}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="card" aria-labelledby="stage-heading">
      <h2 id="stage-heading">Growth stage</h2>
      <FormMessage>{error}</FormMessage>
      <ol className="stages">
        {['seed', 'seedling', 'vegetative', 'flowering', 'fruiting', 'harvested'].map((value) => {
          const s = growthStage(value);
          return (
            <li key={value} aria-current={value === plant.growth_stage ? 'step' : undefined}>
              <span aria-hidden="true">{s.icon}</span>
              {s.label}
            </li>
          );
        })}
      </ol>
      {plant.growth_stage === 'dormant' && <p className="muted">💤 Dormant: resting until the next season.</p>}
      <div className="wizard-nav">
        {next && (
          <button type="button" className="btn primary" onClick={() => change(next)} disabled={busy}>
            Move to {growthStage(next).label.toLowerCase()}
          </button>
        )}
        {plant.growth_stage === 'dormant' ? (
          <button type="button" className="btn secondary" onClick={() => change('vegetative')} disabled={busy}>
            Growing again
          </button>
        ) : (
          plant.growth_stage !== 'harvested' && (
            <button type="button" className="btn secondary" onClick={() => change('dormant')} disabled={busy}>
              Mark dormant
            </button>
          )
        )}
      </div>
    </section>
  );
}

function CareLog({ plant, events, onLogged }) {
  const [type, setType] = useState('water');
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(e) {
    e.preventDefault();
    if (notes.length > 500) {
      setError('Keep notes under 500 characters.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      await logCare({ plantId: plant.id, careType: type, notes });
      setNotes('');
      await onLogged();
    } catch (err) {
      setError(`Couldn’t log care: ${err.message}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="card" aria-labelledby="log-heading">
      <h2 id="log-heading">Care log</h2>
      <form className="log-form" onSubmit={submit} noValidate>
        <FormMessage>{error}</FormMessage>
        <div className="field">
          <label htmlFor="logType">What did you do?</label>
          <select id="logType" value={type} onChange={(e) => setType(e.target.value)}>
            {CARE_TYPES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.icon} {c.label}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="logNotes">Note (optional)</label>
          <textarea id="logNotes" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="e.g. Leaves looking yellow" />
        </div>
        <button type="submit" className="btn secondary" disabled={busy}>
          {busy ? 'Saving…' : 'Log care'}
        </button>
      </form>
      {events.length ? (
        <ul className="history">
          {events.map((ev) => {
            const c = careType(ev.care_type);
            return (
              <li key={ev.id}>
                <span aria-hidden="true">{c.icon}</span>
                <span>
                  <strong>{c.label}</strong> <span className="hint">{dateTimeFmt.format(new Date(ev.done_at))}</span>
                  {ev.notes && <span className="hint">{ev.notes}</span>}
                </span>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="muted">Nothing logged yet.</p>
      )}
    </section>
  );
}

function PlantActions({ plant }) {
  const navigate = useNavigate();
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function remove() {
    setBusy(true);
    try {
      await deletePlant(plant.id);
      navigate('/plants', { replace: true });
    } catch (err) {
      setBusy(false);
      setError(`Couldn’t delete: ${err.message}`);
    }
  }

  return (
    <section className="card">
      <FormMessage>{error}</FormMessage>
      <Link className="btn secondary" to={`/plants/${plant.id}/edit`}>
        Edit plant and schedule
      </Link>
      {confirming ? (
        <div className="confirm">
          <p>Delete {plant.name} and its care history? This can’t be undone.</p>
          <div className="wizard-nav">
            <button type="button" className="btn secondary" onClick={() => setConfirming(false)} disabled={busy}>
              Cancel
            </button>
            <button type="button" className="btn danger" onClick={remove} disabled={busy}>
              {busy ? 'Deleting…' : 'Delete plant'}
            </button>
          </div>
        </div>
      ) : (
        <button type="button" className="btn danger-outline" onClick={() => setConfirming(true)}>
          Delete plant
        </button>
      )}
    </section>
  );
}
