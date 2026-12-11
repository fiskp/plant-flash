import { Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthProvider.jsx';
import { SKILL_LEVELS } from '../lib/validation.js';
import { tipForSkill } from '../shell/navigation.js';

const QUICK_ACTIONS = [
  { to: '/plants', icon: '🪴', label: 'My plants' },
  { to: '/care', icon: '💧', label: 'Care schedule' },
  { to: '/identify', icon: '📷', label: 'Identify a plant' },
  { to: '/community', icon: '🤝', label: 'Community' },
];

export default function HomePage() {
  const { profile } = useAuth();
  const skill = SKILL_LEVELS.find((s) => s.value === profile?.skill_level);

  return (
    <main className="page">
      <header>
        <h1>Hi {profile?.display_name ?? 'gardener'} 👋</h1>
        <p className="muted">
          Gardening in {profile?.location_label}
          {skill && ` · ${skill.label} gardener`}
        </p>
      </header>

      <section className="card" aria-labelledby="today-heading">
        <h2 id="today-heading">Today’s care</h2>
        <p className="muted">Add your plants to see what needs watering, feeding or pruning today.</p>
        <Link className="btn primary" to="/plants">
          Go to my plants
        </Link>
      </section>

      <section aria-labelledby="actions-heading">
        <h2 id="actions-heading">Quick actions</h2>
        <ul className="tile-grid">
          {QUICK_ACTIONS.map((a) => (
            <li key={a.to}>
              <Link className="tile" to={a.to}>
                <span aria-hidden="true">{a.icon}</span>
                {a.label}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="card tip" aria-labelledby="tip-heading">
        <h2 id="tip-heading">Tip for you</h2>
        <p className="muted">{tipForSkill(profile?.skill_level)}</p>
      </section>
    </main>
  );
}
