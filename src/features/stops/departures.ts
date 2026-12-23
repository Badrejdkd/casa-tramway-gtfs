import type { Departure, DirectionId, TransitRoute } from '../../api';

export interface DepartureGroup {
  key: string;
  routeId: string;
  directionId: DirectionId;
  headsign: string;
  route?: TransitRoute;
  departures: Departure[];
}

/**
 * Une heure GTFS peut dépasser 24:00:00 : elle appartient encore au service de la veille.
 */
export function isAfterMidnight(gtfsTime: string): boolean {
  const hour = Number(gtfsTime.split(':')[0]);
  return Number.isFinite(hour) && hour >= 24;
}

/**
 * Regroupe les prochains passages par couple (ligne, direction) pour la lecture.
 */
export function groupDepartures(departures: Departure[], routes: TransitRoute[]): DepartureGroup[] {
  const routesById = new Map(routes.map((route) => [route.id, route]));
  const groups = new Map<string, DepartureGroup>();

  for (const departure of departures) {
    const key = `${departure.routeId}|${departure.directionId}`;
    const existing = groups.get(key);
    if (existing) {
      existing.departures.push(departure);
      continue;
    }

    groups.set(key, {
      key,
      routeId: departure.routeId,
      directionId: departure.directionId,
      headsign: departure.headsign,
      route: routesById.get(departure.routeId),
      departures: [departure],
    });
  }

  return [...groups.values()].map((group) => ({
    ...group,
    departures: [...group.departures].sort((a, b) => a.minutesUntil - b.minutesUntil),
  }));
}
