import { useState } from 'react';
import { Link } from 'react-router-dom';
import { logCare } from './api.js';

export function LoadingCard({ text = 'Loading your garden…' }) {
  return (
    <section className="card" aria-busy="true">
      <p className="muted">{text}</p>
    </section>
  );
}

export function ErrorCard({ message, onRetry }) {
  return (
    <section className="card">
      <div className="banner error" role="alert">
        {message}
      </div>
      {onRetry && (
        <button type="button" className="btn secondary" onClick={onRetry}>
          Try again
        </button>
      )}
    </section>
  );
}

const STATUS_BADGE = { overdue: 'danger', today: 'warn', upcoming: 'ok' };

/** One care task row with a "Done" button that logs the care and refreshes the caller. */
export function CareTaskRow({ task, onDone, showPlant = true }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function markDone() {
    setBusy(true);
    setError('');
    try {
      await logCare({ plantId: task.plant.id, scheduleId: task.schedule.id, careType: task.schedule.care_type });
      await onDone();
    } catch (err) {
      setError(`Couldn’t save: ${err.message}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <li className="task">
      <span className="list-icon" aria-hidden="true">
        {task.care.icon}
      </span>
      <span className="task-text">
        <strong>
          {task.care.label}
          {showPlant && (
            <>
              {' · '}
              <Link to={`/plants/${task.plant.id}`}>{task.plant.name}</Link>
            </>
          )}
        </strong>
        <span className="hint">
          <span className={`badge ${STATUS_BADGE[task.status]}`}>{task.label}</span> every {task.schedule.interval_days}{' '}
          day{task.schedule.interval_days === 1 ? '' : 's'}
        </span>
        {error && (
          <span className="error" role="alert">
            {error}
          </span>
        )}
      </span>
      <button
        type="button"
        className="btn secondary small"
        onClick={markDone}
        disabled={busy}
        aria-label={`Mark ${task.care.label.toLowerCase()} ${task.plant.name} done`}
      >
        {busy ? '…' : 'Done'}
      </button>
    </li>
  );
}
