import type { CSSProperties } from 'react';
import { Link } from 'react-router';
import { useRoutes, useStops } from '../api';

export function HomePage() {
  const routes = useRoutes();
  const stops = useStops();

  const totalRoutes = routes.status === 'success' ? routes.data.length : null;
  const tramCount =
    routes.status === 'success' ? routes.data.filter((r) => r.mode === 'tram').length : null;
  const buswayCount =
    routes.status === 'success' ? routes.data.filter((r) => r.mode === 'busway').length : null;
  const totalStops = stops.status === 'success' ? stops.data.length : null;

  return (
    <div className="home-page">
      <section className="hero-card" aria-labelledby="hero-title">
        <div className="hero-grid">
          <div>
            <p className="hero-eyebrow">Réseau urbain de Casablanca</p>
            <h1 id="hero-title" className="hero-title">
              Explorez le réseau de Casablanca
            </h1>
            <p className="hero-description">
              Consultez les lignes de tramway et de busway, recherchez un arrêt et suivez les
              prochains passages théoriques calculés à partir du flux GTFS.
            </p>
            <div className="hero-actions">
              <Link to="/arrets" className="hero-cta-primary">
                <svg
                  viewBox="0 0 24 24"
                  width="18"
                  height="18"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="11" cy="11" r="7" />
                  <path d="M20 20l-3.5-3.5" />
                </svg>
                <span>Rechercher un arrêt</span>
              </Link>
            </div>
          </div>

          <div className="hero-visual" aria-hidden="true">
            <svg
              className="hero-schematic"
              viewBox="0 0 400 240"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                <pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse">
                  <path
                    d="M 24 0 L 0 0 0 24"
                    fill="none"
                    stroke="rgba(255,255,255,0.06)"
                    strokeWidth="1"
                  />
                </pattern>
              </defs>
              <rect width="400" height="240" rx="10" fill="url(#grid)" />

              {/* Schéma décoratif inspiré d'un plan de lignes urbaines */}
              <path
                d="M28 190 L110 140 L205 140 L270 72 L365 72"
                stroke="#e11d48"
                strokeWidth="7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M36 92 L120 92 L205 140 L315 178 L372 140"
                stroke="#0ea5e9"
                strokeWidth="7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M162 28 L162 116 L205 140 L205 212"
                stroke="#14b8a6"
                strokeWidth="6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M90 212 L205 140 L310 42"
                stroke="#f59e0b"
                strokeWidth="5"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray="10 8"
              />

              {/* Stations */}
              {[
                [28, 190],
                [110, 140],
                [205, 140],
                [270, 72],
                [365, 72],
                [36, 92],
                [120, 92],
                [315, 178],
                [372, 140],
                [162, 28],
                [205, 212],
                [310, 42],
              ].map(([cx, cy], index) => (
                <g key={index}>
                  <circle cx={cx} cy={cy} r="7" fill="#0f2942" stroke="#ffffff" strokeWidth="3" />
                </g>
              ))}
              {/* Pôle central mis en avant */}
              <circle cx="205" cy="140" r="12" fill="#0284c7" stroke="#ffffff" strokeWidth="3.5" />
            </svg>
          </div>
        </div>
      </section>

      <section aria-label="Chiffres clés du flux GTFS" className="stats-grid">
        <article className="stat-card">
          <span className="stat-value">{totalRoutes ?? '—'}</span>
          <span className="stat-label">Lignes actives dans le flux</span>
        </article>
        <article className="stat-card">
          <span className="stat-value">{tramCount ?? '—'}</span>
          <span className="stat-label">Lignes de tramway</span>
        </article>
        <article className="stat-card">
          <span className="stat-value">{buswayCount ?? '—'}</span>
          <span className="stat-label">Lignes de busway</span>
        </article>
        <article className="stat-card">
          <span className="stat-value">{totalStops ?? '—'}</span>
          <span className="stat-label">Points d’arrêt référencés</span>
        </article>
      </section>

      <section aria-labelledby="routes-heading">
        <header className="home-section-header">
          <div>
            <h2 id="routes-heading" className="home-section-title">
              Lignes du réseau
            </h2>
            <p className="home-section-subtitle">
              Couleurs officielles et dénominations issues directement du flux GTFS.
            </p>
          </div>
        </header>

        {routes.status === 'loading' && (
          <p role="status" className="home-state">
            Chargement des lignes…
          </p>
        )}

        {routes.status === 'error' && (
          <div role="alert" className="home-state home-state-error">
            <p>Impossible de charger les lignes : {routes.error.message}</p>
            <button type="button" className="btn-retry" onClick={routes.reload}>
              Réessayer
            </button>
          </div>
        )}

        {routes.status === 'empty' && <p className="home-state">Aucune ligne disponible.</p>}

        {routes.status === 'success' && (
          <ul className="routes-grid">
            {routes.data.map((route) => {
              const cardStyle = { '--route-color': route.color } as CSSProperties;
              return (
                <li key={route.id} className="route-card" style={cardStyle}>
                  <div className="route-card-top">
                    <span
                      className="badge"
                      style={{ backgroundColor: route.color, color: route.textColor }}
                    >
                      {route.shortName}
                    </span>
                    <span className="route-mode-pill">
                      {route.mode === 'tram' ? 'Tramway' : 'Busway'}
                    </span>
                  </div>
                  <p className="route-card-name">{route.longName}</p>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
