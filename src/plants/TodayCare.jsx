import { Link } from 'react-router-dom';
import { buildCareTasks } from './care.js';
import { CareTaskRow } from './components.jsx';
import { useGarden } from './useGarden.js';

/** Home dashboard card: care due today or overdue, with quick "Done" buttons. */
export default function TodayCare() {
  const { loading, error, garden, reload } = useGarden();
  const due = garden
    ? buildCareTasks(garden.plants, garden.schedules, garden.events).filter((t) => t.status !== 'upcoming')
    : [];

  return (
    <section className="card" aria-labelledby="today-heading">
      <h2 id="today-heading">Today’s care</h2>
      {loading ? (
        <p className="muted">Checking your plants…</p>
      ) : error ? (
        <p className="error" role="alert">
          Couldn’t load your care schedule. <button type="button" className="btn link" onClick={reload}>Try again</button>
        </p>
      ) : garden.plants.length === 0 ? (
        <>
          <p className="muted">Add your plants to see what needs watering, feeding or pruning today.</p>
          <Link className="btn primary" to="/plants/new">
            Add a plant
          </Link>
        </>
      ) : due.length === 0 ? (
        <p className="muted">All caught up 🎉 Nothing needs care today.</p>
      ) : (
        <>
          <ul className="tasks">
            {due.slice(0, 4).map((t) => (
              <CareTaskRow key={t.id} task={t} onDone={reload} />
            ))}
          </ul>
          {due.length > 4 && <p className="hint">and {due.length - 4} more</p>}
          <Link to="/care">See full care schedule</Link>
        </>
      )}
    </section>
  );
}
