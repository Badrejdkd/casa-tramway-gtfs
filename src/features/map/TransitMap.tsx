import { useEffect, useMemo } from 'react';
import { CircleMarker, MapContainer, Polyline, Popup, TileLayer, useMap } from 'react-leaflet';
import { Link } from 'react-router';
import 'leaflet/dist/leaflet.css';
import type { RouteShape, Stop, TransitRoute } from '../../api';
import { CASABLANCA_CENTER, DEFAULT_MAP_ZOOM, type Coordinates } from './mapUtils';

export interface TransitMapProps {
  routes: readonly TransitRoute[];
  shapes: readonly RouteShape[];
  stops: readonly Stop[];
  userPosition?: Coordinates | null;
  focusedPosition?: Coordinates | null;
}

const DEFAULT_LINE_COLOR = '#0284c7';
const DEFAULT_STOP_COLOR = '#0f2942';
const FOCUS_ZOOM = 15;

/** Recentre la carte lorsque l'utilisateur demande sa position ou choisit un arrêt proche. */
function MapViewUpdater({ focusedPosition }: { focusedPosition: Coordinates | null }) {
  const map = useMap();

  useEffect(() => {
    if (!focusedPosition) return;
    map.setView([focusedPosition.lat, focusedPosition.lon], FOCUS_ZOOM, { animate: true });
  }, [focusedPosition, map]);

  return null;
}

/**
 * Carte interactive du réseau Casa Tramway (react-leaflet).
 * Composant découplé des données : il affiche les tracés et les arrêts fournis en props.
 */
export function TransitMap({
  routes,
  shapes,
  stops,
  userPosition = null,
  focusedPosition = null,
}: TransitMapProps) {
  const routesById = useMemo(() => new Map(routes.map((route) => [route.id, route])), [routes]);

  return (
    <div className="map-canvas-wrapper" role="region" aria-label="Carte du réseau Casa Tramway">
      <MapContainer
        center={CASABLANCA_CENTER}
        zoom={DEFAULT_MAP_ZOOM}
        scrollWheelZoom
        className="map-canvas"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapViewUpdater focusedPosition={focusedPosition} />

        {shapes.map((shape) => {
          const route = routesById.get(shape.routeId);
          const color = route?.color ?? DEFAULT_LINE_COLOR;

          return (
            <Polyline
              key={`${shape.routeId}-${shape.directionId}`}
              positions={shape.points}
              pathOptions={{ color, weight: 4, opacity: 0.85 }}
            />
          );
        })}

        {stops.map((stop) => {
          const primaryRoute =
            stop.routeIds.length > 0 ? routesById.get(stop.routeIds[0]) : undefined;
          const strokeColor = primaryRoute?.color ?? DEFAULT_STOP_COLOR;

          return (
            <CircleMarker
              key={stop.id}
              center={[stop.lat, stop.lon]}
              radius={6}
              pathOptions={{
                color: strokeColor,
                fillColor: '#ffffff',
                fillOpacity: 1,
                weight: 2.5,
              }}
            >
              <Popup>
                <div className="map-stop-popup">
                  <strong className="map-stop-popup-title">{stop.name}</strong>

                  {stop.routeIds.length > 0 && (
                    <div className="map-stop-popup-badges">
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
                  )}

                  {stop.wheelchairAccessible && (
                    <p className="map-stop-popup-meta">Accessible PMR</p>
                  )}

                  <Link
                    to={`/arrets/${encodeURIComponent(stop.id)}`}
                    className="map-stop-popup-link"
                  >
                    Voir les prochains passages
                  </Link>
                </div>
              </Popup>
            </CircleMarker>
          );
        })}

        {userPosition && (
          <CircleMarker
            center={[userPosition.lat, userPosition.lon]}
            radius={8}
            pathOptions={{
              color: '#0284c7',
              fillColor: '#38bdf8',
              fillOpacity: 0.9,
              weight: 3,
            }}
          >
            <Popup>Votre position actuelle</Popup>
          </CircleMarker>
        )}
      </MapContainer>
    </div>
  );
}
