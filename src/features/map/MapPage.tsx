import { useCallback, useMemo, useState } from 'react';
import { useRoutes, useShapes, useStops, type Stop } from '../../api';
import { LineFilter } from './LineFilter';
import { NearbyStopsPanel } from './NearbyStopsPanel';
import { TransitMap } from './TransitMap';
import {
  filterShapesByRoutes,
  filterStopsByRoutes,
  findNearbyStops,
  type Coordinates,
} from './mapUtils';
import { useGeolocation } from './useGeolocation';
import './map.css';

/**
 * Page /carte : carte interactive du réseau Casa Tramway,
 * filtres par ligne et recherche des arrêts proches par géolocalisation.
 */
export function MapPage() {
  const routes = useRoutes();
  const shapes = useShapes();
  const stops = useStops();
  const geo = useGeolocation();

  const [selectedRouteIds, setSelectedRouteIds] = useState<string[]>([]);
  const [selectedStopPosition, setSelectedStopPosition] = useState<Coordinates | null>(null);

  const isLoading =
    routes.status === 'loading' || shapes.status === 'loading' || stops.status === 'loading';

  const firstError =
    routes.status === 'error'
      ? routes.error
      : shapes.status === 'error'
        ? shapes.error
        : stops.status === 'error'
          ? stops.error
          : null;

  const isEmpty =
    !isLoading && !firstError && (routes.status === 'empty' || stops.status === 'empty');

  const routesList = useMemo(() => (routes.status === 'success' ? routes.data : []), [routes]);
  const shapesList = useMemo(() => (shapes.status === 'success' ? shapes.data : []), [shapes]);
  const stopsList = useMemo(() => (stops.status === 'success' ? stops.data : []), [stops]);

  const filteredShapes = useMemo(
    () => filterShapesByRoutes(shapesList, selectedRouteIds),
    [shapesList, selectedRouteIds],
  );

  const filteredStops = useMemo(
    () => filterStopsByRoutes(stopsList, selectedRouteIds),
    [stopsList, selectedRouteIds],
  );

  const nearbyStops = useMemo(
    () => (geo.position ? findNearbyStops(filteredStops, geo.position, 5) : []),
    [filteredStops, geo.position],
  );

  const focusedPosition = selectedStopPosition ?? geo.position;

  const handleToggleRoute = useCallback((routeId: string) => {
    setSelectedRouteIds((current) =>
      current.includes(routeId) ? current.filter((id) => id !== routeId) : [...current, routeId],
    );
  }, []);

  const handleResetRoutes = useCallback(() => {
    setSelectedRouteIds([]);
  }, []);

  const handleLocate = useCallback(() => {
    setSelectedStopPosition(null);
    geo.locate();
  }, [geo]);

  const handleClearLocation = useCallback(() => {
    setSelectedStopPosition(null);
    geo.clear();
  }, [geo]);

  const handleSelectStop = useCallback((stop: Stop) => {
    setSelectedStopPosition({ lat: stop.lat, lon: stop.lon });
  }, []);

  const handleRetry = useCallback(() => {
    if (routes.status === 'error') routes.reload();
    if (shapes.status === 'error') shapes.reload();
    if (stops.status === 'error') stops.reload();
  }, [routes, shapes, stops]);

  return (
    <div className="map-page">
      <header className="map-hero-header">
        <div>
          <h1 className="map-page-title">Carte du réseau</h1>
          <p className="map-subtitle">
            Explorez les lignes de tramway et de busway de Casablanca, filtrez par ligne et trouvez
            les arrêts les plus proches.
          </p>
        </div>

        {stops.status === 'success' && (
          <span className="map-count-pill">
            {filteredStops.length} arrêt{filteredStops.length > 1 ? 's' : ''} affiché
            {filteredStops.length > 1 ? 's' : ''}
          </span>
        )}
      </header>

      {isLoading && (
        <p role="status" className="map-state">
          Chargement de la carte du réseau…
        </p>
      )}

      {firstError && (
        <div role="alert" className="map-state map-state-error">
          <p>Impossible de charger les données de la carte : {firstError.message}</p>
          <button type="button" className="btn-retry" onClick={handleRetry}>
            Réessayer
          </button>
        </div>
      )}

      {isEmpty && (
        <p className="map-state">Aucune donnée cartographique disponible dans le flux actuel.</p>
      )}

      {!isLoading && !firstError && !isEmpty && (
        <section className="map-workspace" aria-label="Exploration cartographique">
          <LineFilter
            routes={routesList}
            selectedRouteIds={selectedRouteIds}
            onToggleRoute={handleToggleRoute}
            onReset={handleResetRoutes}
          />

          <div className="map-layout">
            <TransitMap
              routes={routesList}
              shapes={filteredShapes}
              stops={filteredStops}
              userPosition={geo.position}
              focusedPosition={focusedPosition}
            />

            <NearbyStopsPanel
              nearbyStops={nearbyStops}
              routes={routesList}
              status={geo.status}
              errorMessage={geo.errorMessage}
              onLocate={handleLocate}
              onClear={handleClearLocation}
              onSelectStop={handleSelectStop}
            />
          </div>
        </section>
      )}
    </div>
  );
}
