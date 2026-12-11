import { Link, NavLink, Outlet } from 'react-router-dom';
import { NAV_ITEMS } from './navigation.js';

/** UC6 Dashboard shell (Joanna Keziah Austin): header, page content and bottom tab bar. */
export default function AppLayout() {
  return (
    <div className="app-shell">
      <a className="skip-link" href="#content">
        Skip to content
      </a>
      <header className="app-header">
        <Link to="/" className="brand">
          <span aria-hidden="true">🌱</span> Gardening Assistant
        </Link>
      </header>
      <div id="content" tabIndex={-1} className="app-content">
        <Outlet />
      </div>
      <nav className="tab-bar" aria-label="Main">
        {NAV_ITEMS.map((item) => (
          <NavLink key={item.to} to={item.to} end={item.end} className="tab">
            <span className="tab-icon" aria-hidden="true">
              {item.icon}
            </span>
            {item.label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
