import { Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthProvider.jsx';

const SECTIONS = [
  { to: '/settings/account', icon: '🔐', label: 'Account', hint: 'Name, email, password and verification' },
  { to: '/settings/profile', icon: '👤', label: 'Profile and preferences', hint: 'Location, skill level and app preferences' },
  { to: '/settings/offline', icon: '📶', label: 'Offline mode', hint: 'Use the app without a connection' },
];

export default function SettingsPage() {
  const { user, signOut } = useAuth();
  return (
    <main className="page">
      <h1>Settings</h1>
      <p className="muted">Signed in as {user?.email}</p>
      <ul className="list card">
        {SECTIONS.map((s) => (
          <li key={s.to}>
            <Link className="list-row" to={s.to}>
              <span className="list-icon" aria-hidden="true">
                {s.icon}
              </span>
              <span>
                <strong>{s.label}</strong>
                <span className="hint">{s.hint}</span>
              </span>
              <span className="chevron" aria-hidden="true">
                ›
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <button type="button" className="btn secondary" onClick={signOut}>
        Log out
      </button>
    </main>
  );
}
