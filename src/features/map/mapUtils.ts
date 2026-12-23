import type { RouteShape, Stop } from '../../api';

export interface Coordinates {
  lat: number;
  lon: number;
}

export interface NearbyStop {
  stop: Stop;
  distanceMeters: number;
}

/** Centre géographique par défaut de Casablanca pour l'ouverture de la carte. */
export const CASABLANCA_CENTER: [number, number] = [33.5731, -7.5898];
export const DEFAULT_MAP_ZOOM = 12;

const EARTH_RADIUS_METERS = 6_371_000;

function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

/**
 * Filtre les tracés selon les lignes sélectionnées.
 * Une sélection vide affiche toutes les lignes.
 */
export function filterShapesByRoutes(
  shapes: readonly RouteShape[],
  selectedRouteIds: readonly string[],
): RouteShape[] {
  if (selectedRouteIds.length === 0) {
    return [...shapes];
  }
  const selectedSet = new Set(selectedRouteIds);
  return shapes.filter((shape) => selectedSet.has(shape.routeId));
}

/**
 * Filtre les arrêts selon les lignes sélectionnées.
 * Un arrêt est conservé s'il est desservi par au moins une ligne active.
 */
export function filterStopsByRoutes(
  stops: readonly Stop[],
  selectedRouteIds: readonly string[],
): Stop[] {
  if (selectedRouteIds.length === 0) {
    return [...stops];
  }
  const selectedSet = new Set(selectedRouteIds);
  return stops.filter((stop) => stop.routeIds.some((routeId) => selectedSet.has(routeId)));
}

/** Calcule la distance à vol d'oiseau (formule de Haversine) en mètres. */
export function calculateDistanceMeters(from: Coordinates, to: Coordinates): number {
  const deltaLat = toRadians(to.lat - from.lat);
  const deltaLon = toRadians(to.lon - from.lon);
  const lat1 = toRadians(from.lat);
  const lat2 = toRadians(to.lat);

  const a =
    Math.sin(deltaLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(deltaLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return EARTH_RADIUS_METERS * c;
}

/** Retourne les arrêts les plus proches d'une position, triés par distance croissante. */
export function findNearbyStops(
  stops: readonly Stop[],
  position: Coordinates,
  limit = 5,
): NearbyStop[] {
  if (limit <= 0) {
    return [];
  }

  return stops
    .map((stop) => ({
      stop,
      distanceMeters: calculateDistanceMeters(position, { lat: stop.lat, lon: stop.lon }),
    }))
    .sort((a, b) => a.distanceMeters - b.distanceMeters)
    .slice(0, limit);
}

/** Formate une distance en mètres ou en kilomètres pour l'affichage. */
export function formatDistance(meters: number): string {
  if (meters < 1000) {
    return `${Math.round(meters)} m`;
  }
  const km = (Math.round(meters / 100) / 10).toFixed(1).replace('.', ',');
  return `${km} km`;
}
