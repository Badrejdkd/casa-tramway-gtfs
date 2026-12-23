import { useMemo } from 'react';
import { Link } from 'react-router';
import { useRoutes, useStops } from '../../api';
import { StopSearchForm } from './StopSearchForm';
import { useFavorites } from './useFavorites';
import './stops.css';

/**
 * Page /arrets : recherche d'arrêts avec autocomplétion et gestion des favoris.
 */
export function StopsSearchPage() {
  const stops = useStops();
  const routes = useRoutes();
  const { favoriteIds, removeFavorite } = useFavorites();

  const routesList = useMemo(() => (routes.status === 'success' ? routes.data : []), [routes]);
  const routesById = useMemo(
    () => new Map(routesList.map((route) => [route.id, route])),
    [routesList],
  );

  const favoriteStops = useMemo(() => {
    if (stops.status !== 'success') return [];
    const byId = new Map(stops.data.map((stop) => [stop.id, stop]));
    return favoriteIds.flatMap((id) => {
      const stop = byId.get(id);
      return stop ? [stop] : [];
    });
  }, [stops, favoriteIds]);

  return (
    <div className="stops-page">
      <header className="stops-hero-header">
        <div>
          <h1 className="stops-page-title">Arrêts et prochains passages</h1>
          <p className="stops-subtitle">
            Recherchez un arrêt du réseau Casa Tramway pour consulter ses prochains départs
            théoriques et enregistrer vos favoris.
          </p>
        </div>

        {stops.status === 'success' && (
          <span className="stops-count-pill">{stops.data.length} arrêts disponibles</span>
        )}
      </header>

      <section className="stops-panel" aria-label="Recherche d’arrêts">
        {stops.status === 'loading' && (
          <p role="status" className="stops-state">
            Chargement des arrêts…
          </p>
        )}

        {stops.status === 'error' && (
          <div role="alert" className="stops-state stops-state-error">
            <p>Impossible de charger les arrêts : {stops.error.message}</p>
            <button type="button" className="stops-primary-btn" onClick={stops.reload}>
              Réessayer
            </button>
          </div>
        )}

        {stops.status === 'empty' && (
          <p className="stops-state">Aucun arrêt n’est disponible dans le flux actuel.</p>
        )}

        {stops.status === 'success' && (
          <>
            <StopSearchForm stops={stops.data} routes={routesList} />

            <section aria-labelledby="favorites-heading" className="stops-favorites">
              <div className="stops-section-header">
                <h2 id="favorites-heading" className="stops-section-title">
                  Mes favoris
                </h2>
                {favoriteStops.length > 0 && (
                  <span className="stops-section-count">{favoriteStops.length} enregistré(s)</span>
                )}
              </div>

              {favoriteStops.length === 0 ? (
                <div className="stops-empty-card">
                  <svg
                    viewBox="0 0 24 24"
                    width="22"
                    height="22"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M12 3l2.7 5.5 6.1.9-4.4 4.3 1 6-5.4-2.9-5.4 2.9 1-6-4.4-4.3 6.1-.9z" />
                  </svg>
                  <p>
                    Enregistrez vos arrêts favoris depuis leur fiche horaire pour les retrouver ici
                    en un clic.
                  </p>
                </div>
              ) : (
                <ul className="stops-favorite-list">
                  {favoriteStops.map((stop) => (
                    <li key={stop.id} className="stops-favorite-item">
                      <Link
                        to={`/arrets/${encodeURIComponent(stop.id)}`}
                        className="stops-favorite-link"
                      >
                        <span className="stops-favorite-name">{stop.name}</span>
                        <span className="stops-badges">
                          {stop.routeIds.map((routeId) => {
                            const route = routesById.get(routeId);
                            return (
                              <span
                                key={routeId}
                                className="badge"
                                style={
                                  route
                                    ? { backgroundColor: route.color, color: route.textColor }
                                    : undefined
                                }
                              >
                                {route?.shortName ?? routeId}
                              </span>
                            );
                          })}
                        </span>
                      </Link>

                      <button
                        type="button"
                        className="stops-secondary-btn"
                        aria-label={`Retirer ${stop.name} des favoris`}
                        onClick={() => removeFavorite(stop.id)}
                      >
                        Retirer
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </>
        )}
      </section>
    </div>
  );
}
