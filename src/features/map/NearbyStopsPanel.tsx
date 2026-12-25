import { useMemo } from 'react';
import { Link } from 'react-router';
import type { Stop, TransitRoute } from '../../api';
import { formatDistance, type NearbyStop } from './mapUtils';
import type { GeolocationStatus } from './useGeolocation';

export interface NearbyStopsPanelProps {
  nearbyStops: readonly NearbyStop[];
  routes: readonly TransitRoute[];
  status: GeolocationStatus;
  errorMessage: string | null;
  onLocate: () => void;
  onClear: () => void;
  onSelectStop: (stop: Stop) => void;
}

/**
 * Panneau « Arrêts proches » découplé des données.
 * Permet de déclencher la géolocalisation, de centrer la carte sur un arrêt proche
 * et d'ouvrir directement sa fiche horaire.
 */
export function NearbyStopsPanel({
  nearbyStops,
  routes,
  status,
  errorMessage,
  onLocate,
  onClear,
  onSelectStop,
}: NearbyStopsPanelProps) {
  const routesById = useMemo(() => new Map(routes.map((route) => [route.id, route])), [routes]);

  return (
    <section className="map-nearby-panel" aria-labelledby="nearby-stops-heading">
      <div className="map-nearby-header">
        <div>
          <h2 id="nearby-stops-heading" className="map-nearby-title">
            Arrêts proches
          </h2>
          <p className="map-nearby-subtitle">
            Utilisez votre position pour afficher les arrêts les plus proches sur la carte.
          </p>
        </div>

        <div className="map-nearby-actions">
          <button
            type="button"
            className="map-locate-btn"
            disabled={status === 'loading'}
            onClick={onLocate}
          >
            {status === 'loading' ? 'Localisation en cours…' : 'Me localiser'}
          </button>

          {status === 'success' && (
            <button type="button" className="map-clear-btn" onClick={onClear}>
              Effacer
            </button>
          )}
        </div>
      </div>

      {status === 'error' && errorMessage && (
        <p role="alert" className="map-nearby-error">
          {errorMessage}
        </p>
      )}

      {status === 'success' && nearbyStops.length === 0 && (
        <p className="map-nearby-empty">Aucun arrêt ne correspond aux lignes sélectionnées.</p>
      )}

      {status === 'success' && nearbyStops.length > 0 && (
        <ul className="map-nearby-list">
          {nearbyStops.map(({ stop, distanceMeters }) => (
            <li key={stop.id} className="map-nearby-item">
              <div className="map-nearby-info">
                <div className="map-nearby-top">
                  <span className="map-nearby-name">{stop.name}</span>
                  <span className="map-nearby-distance">{formatDistance(distanceMeters)}</span>
                </div>

                <div className="map-nearby-badges">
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
                </div>
              </div>

              <div className="map-nearby-item-actions">
                <button
                  type="button"
                  className="map-focus-btn"
                  aria-label={`Centrer la carte sur ${stop.name}`}
                  onClick={() => onSelectStop(stop)}
                >
                  Centrer
                </button>

                <Link to={`/arrets/${encodeURIComponent(stop.id)}`} className="map-stop-link">
                  Horaires
                </Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
