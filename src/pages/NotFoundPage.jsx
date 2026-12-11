import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <main className="page">
      <section className="card empty-state">
        <span className="empty-icon" aria-hidden="true">
          🍂
        </span>
        <h1>Page not found</h1>
        <p className="muted">That page doesn’t exist or has moved.</p>
        <Link className="btn primary" to="/">
          Go to home
        </Link>
      </section>
    </main>
  );
}
