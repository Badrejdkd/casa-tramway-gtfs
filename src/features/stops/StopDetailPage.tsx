import { useMemo } from 'react';
import { Link, useParams } from 'react-router';
import { ApiError, useDepartures, useFeedInfo, useRoutes } from '../../api';
import { DeparturesBoard } from './DeparturesBoard';
import { useFavorites } from './useFavorites';
import './stops.css';

const REFRESH_INTERVAL_MS = 30_000;

/**
 * Page /arrets/:id : fiche arrêt, favori, date de référence et prochains passages
 * rafraîchis automatiquement grâce à l'option refreshMs de useDepartures.
 */
export function StopDetailPage() {
  const { id } = useParams<{ id: string }>();
  const stopId = id ?? null;

  const departures = useDepartures(stopId, { refreshMs: REFRESH_INTERVAL_MS });
  const routes = useRoutes();
  const feed = useFeedInfo();
  const { isFavorite, toggleFavorite } = useFavorites();

  const routesList = useMemo(() => (routes.status === 'success' ? routes.data : []), [routes]);
  const routesById = useMemo(
    () => new Map(routesList.map((route) => [route.id, route])),
    [routesList],
  );

  const hasData = departures.status === 'success' || departures.status === 'empty';
  const stop = hasData ? departures.data.stop : null;
  const isNotFound =
    departures.status === 'error' &&
    departures.error instanceof ApiError &&
    departures.error.status === 404;

  return (
    <div className="stops-page">
      <section className="stops-panel">
        <nav aria-label="Retour" className="stops-back-nav">
          <Link to="/arrets" className="stops-back-link">
            ← Retour à la recherche d’arrêts
          </Link>
        </nav>

        {departures.status === 'loading' && (
          <p role="status" className="stops-state">
            Chargement des prochains passages…
          </p>
        )}

        {departures.status === 'error' && (
          <div role="alert" className="stops-state stops-state-error">
            <p>
              {isNotFound
                ? `Arrêt introuvable : aucun arrêt ne correspond à l’identifiant « ${stopId ?? ''} ».`
                : `Impossible de charger les prochains passages : ${departures.error.message}`}
            </p>
            {!isNotFound && (
              <button type="button" className="stops-primary-btn" onClick={departures.reload}>
                Réessayer
              </button>
            )}
          </div>
        )}

        {hasData && stop && (
          <>
            <header className="stops-detail-header">
              <div>
                <h1 className="stops-detail-title">{stop.name}</h1>

                <div className="stops-detail-tags">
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

                  {stop.wheelchairAccessible && (
                    <span className="stops-info-pill">Accessible PMR</span>
                  )}
                </div>
              </div>

              <button
                type="button"
                className={
                  isFavorite(stop.id) ? 'stops-fav-btn stops-fav-btn-active' : 'stops-fav-btn'
                }
                aria-pressed={isFavorite(stop.id)}
                onClick={() => toggleFavorite(stop.id)}
              >
                {isFavorite(stop.id) ? '★ Retirer des favoris' : '☆ Ajouter aux favoris'}
              </button>
            </header>

            <div className="stops-meta-bar">
              <p className="stops-meta-text" aria-live="polite">
                Date de référence : <strong>{departures.data.date}</strong> à{' '}
                <strong>{departures.data.time}</strong> · Actualisation auto toutes les 30 s.
              </p>

              <button type="button" className="stops-secondary-btn" onClick={departures.reload}>
                Actualiser
              </button>
            </div>

            {feed.status === 'success' && feed.data.simulated && (
              <p className="stops-warning-box" role="note">
                Calendrier régulier expiré (fin le {feed.data.regularService.end}) : les horaires
                affichés sont ceux du {feed.data.referenceDate}.
              </p>
            )}

            {stop.arrivalOnly ? (
              <p className="stops-empty-card">
                Terminus d’arrivée uniquement : aucun départ n’est prévu depuis cet arrêt.
              </p>
            ) : departures.status === 'empty' ? (
              <p className="stops-empty-card">
                Aucun passage prévu pour cet arrêt à la date du {departures.data.date}.
              </p>
            ) : (
              <DeparturesBoard departures={departures.data.departures} routes={routesList} />
            )}
          </>
        )}
      </section>
    </div>
  );
}
