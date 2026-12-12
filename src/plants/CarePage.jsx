import { Link } from 'react-router-dom';
import { buildCareTasks, groupTasks } from './care.js';
import { CareTaskRow, ErrorCard, LoadingCard } from './components.jsx';
import { useGarden } from './useGarden.js';

const GROUPS = [
  { key: 'overdue', title: 'Overdue' },
  { key: 'today', title: 'Today' },
  { key: 'upcoming', title: 'Coming up' },
];

/** UC8: every plant's care tasks, grouped by when they are due. */
export default function CarePage() {
  const { loading, error, garden, reload } = useGarden();
  const tasks = garden ? buildCareTasks(garden.plants, garden.schedules, garden.events) : [];
  const groups = groupTasks(tasks);

  return (
    <main className="page">
      <h1>Care schedule</h1>
      {loading ? (
        <LoadingCard />
      ) : error ? (
        <ErrorCard message={error} onRetry={reload} />
      ) : tasks.length === 0 ? (
        <section className="card empty-state">
          <span className="empty-icon" aria-hidden="true">
            💧
          </span>
          <h2>Nothing scheduled</h2>
          <p className="muted">Add a plant with a watering or feeding schedule and its care shows up here.</p>
          <Link className="btn primary" to="/plants">
            Go to my plants
          </Link>
        </section>
      ) : (
        <>
          {groups.overdue.length + groups.today.length === 0 && (
            <div className="banner success" role="status">
              All caught up for today 🎉
            </div>
          )}
          {GROUPS.filter((g) => groups[g.key].length).map((g) => (
            <section key={g.key} className="card" aria-labelledby={`care-${g.key}`}>
              <h2 id={`care-${g.key}`}>
                {g.title} <span className="count">{groups[g.key].length}</span>
              </h2>
              <ul className="tasks">
                {groups[g.key].map((t) => (
                  <CareTaskRow key={t.id} task={t} onDone={reload} />
                ))}
              </ul>
            </section>
          ))}
        </>
      )}
    </main>
  );
}
