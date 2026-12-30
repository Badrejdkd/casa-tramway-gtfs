import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router';
import { FeedNotice } from './FeedNotice';

/**
 * Gabarit principal de l'application : header sticky, bandeau GTFS discret,
 * contenu de la page et pied de page.
 */
export function Layout() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <header className="site-header">
        <div className="container site-header-inner">
          <Link to="/" className="brand-link" onClick={() => setMenuOpen(false)}>
            <span className="brand-logo" aria-hidden="true">
              <svg
                viewBox="0 0 24 24"
                width="22"
                height="22"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="5" y="4" width="14" height="12" rx="3" />
                <path d="M5 10h14" />
                <circle cx="9" cy="13" r="0.8" fill="currentColor" stroke="none" />
                <circle cx="15" cy="13" r="0.8" fill="currentColor" stroke="none" />
                <path d="M8 2l4 2 4-2" />
                <path d="M8 16l-2 4M16 16l2 4M7 19h10" />
              </svg>
            </span>

            <span className="brand-text">
              <span className="brand-name">Casa Tramway</span>
              <span className="brand-city">Casablanca</span>
            </span>
          </Link>

          <button
            type="button"
            className="mobile-menu-btn"
            aria-label={menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            aria-expanded={menuOpen}
            aria-controls="main-nav"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <svg
              viewBox="0 0 24 24"
              width="20"
              height="20"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              {menuOpen ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>

          <nav
            id="main-nav"
            aria-label="Navigation principale"
            className={menuOpen ? 'header-nav header-nav-open' : 'header-nav'}
          >
            <NavLink to="/" end className="nav-link" onClick={() => setMenuOpen(false)}>
              <svg
                viewBox="0 0 24 24"
                width="16"
                height="16"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M3 10.5L12 3l9 7.5" />
                <path d="M5 9.5V20h14V9.5" />
              </svg>
              <span>Accueil</span>
            </NavLink>

            <NavLink to="/arrets" className="nav-link" onClick={() => setMenuOpen(false)}>
              <svg
                viewBox="0 0 24 24"
                width="16"
                height="16"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="M20 20l-3.5-3.5" />
              </svg>
              <span>Arrêts</span>
            </NavLink>

            <NavLink to="/carte" className="nav-link" onClick={() => setMenuOpen(false)}>
              <svg
                viewBox="0 0 24 24"
                width="16"
                height="16"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21" />
                <line x1="9" y1="3" x2="9" y2="18" />
                <line x1="15" y1="6" x2="15" y2="21" />
              </svg>
              <span>Carte</span>
            </NavLink>

            <NavLink to="/lignes" className="nav-link" onClick={() => setMenuOpen(false)}>
              <svg
                viewBox="0 0 24 24"
                width="16"
                height="16"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M4 20V10M12 20V4M20 20v-7" />
              </svg>
              <span>Lignes</span>
            </NavLink>
          </nav>
        </div>
      </header>

      <FeedNotice />

      <main className="container site-main">
        <Outlet />
      </main>

      <footer className="site-footer">
        <div className="container site-footer-inner">
          <p>Casa Tramway — Interface de consultation du flux GTFS communautaire.</p>
          <p>Projet académique M2 MBDS · Horaires théoriques</p>
        </div>
      </footer>
    </>
  );
}
