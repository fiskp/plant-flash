import { Link } from 'react-router-dom';
import { PLANNED_FEATURES } from '../shell/navigation.js';

/** A clear "coming soon" screen for app areas scheduled in a later phase, so navigation never dead-ends. */
export default function PlannedFeature({ feature, backTo = '/', backLabel = 'Back to home' }) {
  const info = PLANNED_FEATURES[feature];
  return (
    <main className="page">
      <section className="card empty-state">
        <span className="empty-icon" aria-hidden="true">
          {info.icon}
        </span>
        <h1>{info.title}</h1>
        <p>{info.summary}</p>
        <p>
          <span className="badge warn">Planned</span> <span className="hint">{info.phase}</span>
        </p>
        <Link className="btn secondary" to={backTo}>
          {backLabel}
        </Link>
      </section>
    </main>
  );
}
