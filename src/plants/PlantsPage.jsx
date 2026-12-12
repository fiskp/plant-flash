import { useState } from 'react';
import { Link } from 'react-router-dom';
import { addSampleGarden } from './api.js';
import { buildCareTasks, growthStage } from './care.js';
import { ErrorCard, LoadingCard } from './components.jsx';
import { useGarden } from './useGarden.js';

/** UC8: list of the user's plants with their stage and most urgent care. */
export default function PlantsPage() {
  const { loading, error, garden, reload } = useGarden();

  return (
    <main className="page">
      <header className="page-header">
        <h1>My plants</h1>
        <Link className="btn primary small" to="/plants/new">
          + Add plant
        </Link>
      </header>
      {loading ? (
        <LoadingCard />
      ) : error ? (
        <ErrorCard message={error} onRetry={reload} />
      ) : garden.plants.length === 0 ? (
        <EmptyGarden onAdded={reload} />
      ) : (
        <PlantList garden={garden} />
      )}
    </main>
  );
}

function PlantList({ garden }) {
  const tasks = buildCareTasks(garden.plants, garden.schedules, garden.events);
  const nextTask = (plantId) => tasks.find((t) => t.plant.id === plantId);

  return (
    <ul className="list card">
      {garden.plants.map((plant) => {
        const stage = growthStage(plant.growth_stage);
        const task = nextTask(plant.id);
        return (
          <li key={plant.id}>
            <Link className="list-row" to={`/plants/${plant.id}`}>
              <span className="list-icon" aria-hidden="true">
                {stage.icon}
              </span>
              <span>
                <strong>{plant.name}</strong>
                <span className="hint">
                  {[plant.species, plant.garden_location, stage.label].filter(Boolean).join(' · ')}
                </span>
                {task && (
                  <span className={`hint due-${task.status}`}>
                    {task.care.icon} {task.care.label}: {task.label.toLowerCase()}
                  </span>
                )}
              </span>
              <span className="chevron" aria-hidden="true">
                ›
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function EmptyGarden({ onAdded }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function addSamples() {
    setBusy(true);
    setError('');
    try {
      await addSampleGarden();
      await onAdded();
    } catch (err) {
      setError(`Couldn’t add sample plants: ${err.message}`);
      setBusy(false);
    }
  }

  return (
    <section className="card empty-state">
      <span className="empty-icon" aria-hidden="true">
        🪴
      </span>
      <h2>No plants yet</h2>
      <p className="muted">Add the plants you grow to get a care schedule and track how they grow.</p>
      {error && (
        <div className="banner error" role="alert">
          {error}
        </div>
      )}
      <Link className="btn primary" to="/plants/new">
        Add your first plant
      </Link>
      <button type="button" className="btn link" onClick={addSamples} disabled={busy}>
        {busy ? 'Adding…' : 'Or try it with 3 sample plants'}
      </button>
    </section>
  );
}
