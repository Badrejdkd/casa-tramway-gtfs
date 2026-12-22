import type { DirectionId, RouteStop, Stop, TransitRoute } from '../../shared/types';
import type { GtfsModel, Trip } from './model';
import type { GtfsTables, Row } from './readZip';
import { parseGtfsDate, parseGtfsTime } from './time';

const WEEKDAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

/** Lit une colonne obligatoire ; une valeur vide arrête l'import. */
function required(row: Row, column: string): string {
  const value = row[column];
  if (!value) throw new Error(`Colonne "${column}" vide ou absente : ${JSON.stringify(row)}`);
  return value;
}

function requiredNumber(row: Row, column: string): number {
  const value = Number(required(row, column));
  if (!Number.isFinite(value))
    throw new Error(`Colonne "${column}" non numérique : ${JSON.stringify(row)}`);
  return value;
}

function toDirection(row: Row): DirectionId {
  return required(row, 'direction_id') === '1' ? 1 : 0;
}

/** Regroupe des lignes par clé, pour éviter de reparcourir un fichier entier à chaque trajet. */
function groupBy(rows: Row[], column: string): Map<string, Row[]> {
  const groups = new Map<string, Row[]>();
  for (const row of rows) {
    const key = required(row, column);
    const group = groups.get(key);
    if (group) group.push(row);
    else groups.set(key, [row]);
  }
  return groups;
}

function toRoute(row: Row): TransitRoute {
  return {
    id: required(row, 'route_id'),
    shortName: required(row, 'route_short_name'),
    longName: required(row, 'route_long_name'),
    // route_type GTFS : 0 = tramway, 3 = bus (ici les lignes de busway).
    mode: required(row, 'route_type') === '0' ? 'tram' : 'busway',
    color: `#${(row.route_color || '666666').toLowerCase()}`,
    textColor: `#${(row.route_text_color || 'ffffff').toLowerCase()}`,
  };
}

/** Transforme les tables GTFS brutes en modèle interrogeable. Fonction pure. */
export function buildModel(tables: GtfsTables, source: string): GtfsModel {
  const stopNames = new Map(
    tables.stops.map((row) => [required(row, 'stop_id'), required(row, 'stop_name')]),
  );
  const stopTimesByTrip = groupBy(tables.stop_times, 'trip_id');
  const frequenciesByTrip = groupBy(tables.frequencies, 'trip_id');
  const shapesById = groupBy(tables.shapes, 'shape_id');

  const toRouteStops = (tripId: string): RouteStop[] => {
    const rows = (stopTimesByTrip.get(tripId) ?? []).toSorted(
      (a, b) => requiredNumber(a, 'stop_sequence') - requiredNumber(b, 'stop_sequence'),
    );
    if (rows.length === 0) throw new Error(`Trajet sans horaire : ${tripId}`);
    const origin = parseGtfsTime(required(rows[0], 'departure_time'));
    return rows.map((row) => {
      const stopId = required(row, 'stop_id');
      const name = stopNames.get(stopId);
      if (!name) throw new Error(`Arrêt inconnu dans stop_times : ${stopId}`);
      return {
        stopId,
        name,
        sequence: requiredNumber(row, 'stop_sequence'),
        offsetSeconds: parseGtfsTime(required(row, 'departure_time')) - origin,
      };
    });
  };

  const trips: Trip[] = tables.trips.map((row) => {
    const id = required(row, 'trip_id');
    return {
      id,
      routeId: required(row, 'route_id'),
      serviceId: required(row, 'service_id'),
      directionId: toDirection(row),
      headsign: required(row, 'trip_headsign'),
      stops: toRouteStops(id),
      frequencies: (frequenciesByTrip.get(id) ?? [])
        .map((frequency) => ({
          startSeconds: parseGtfsTime(required(frequency, 'start_time')),
          endSeconds: parseGtfsTime(required(frequency, 'end_time')),
          headwaySeconds: requiredNumber(frequency, 'headway_secs'),
        }))
        .sort((a, b) => a.startSeconds - b.startSeconds),
    };
  });

  const routeIdsByStop = new Map<string, Set<string>>();
  const stopsWithDeparture = new Set<string>();
  for (const trip of trips) {
    trip.stops.forEach(({ stopId }, index) => {
      const routeIds = routeIdsByStop.get(stopId) ?? new Set<string>();
      routeIdsByStop.set(stopId, routeIds.add(trip.routeId));
      if (index < trip.stops.length - 1) stopsWithDeparture.add(stopId);
    });
  }

  const stops: Stop[] = tables.stops.map((row) => {
    const id = required(row, 'stop_id');
    return {
      id,
      name: required(row, 'stop_name'),
      lat: requiredNumber(row, 'stop_lat'),
      lon: requiredNumber(row, 'stop_lon'),
      wheelchairAccessible: row.wheelchair_boarding === '1',
      routeIds: [...(routeIdsByStop.get(id) ?? [])],
      arrivalOnly: routeIdsByStop.has(id) && !stopsWithDeparture.has(id),
    };
  });

  // Plusieurs trajets partagent le même tracé : on n'en garde qu'un par ligne et direction.
  const shapeTrips = new Map(
    tables.trips
      .filter((row) => row.shape_id)
      .map((row) => [`${row.route_id}|${row.direction_id}`, row]),
  );

  return {
    source,
    routes: tables.routes.map(toRoute),
    stops: stops.sort((a, b) => a.name.localeCompare(b.name, 'fr')),
    trips,
    shapes: [...shapeTrips.values()].map((row) => ({
      routeId: required(row, 'route_id'),
      directionId: toDirection(row),
      points: (shapesById.get(row.shape_id) ?? [])
        .toSorted(
          (a, b) => requiredNumber(a, 'shape_pt_sequence') - requiredNumber(b, 'shape_pt_sequence'),
        )
        .map((point) => [
          requiredNumber(point, 'shape_pt_lat'),
          requiredNumber(point, 'shape_pt_lon'),
        ]),
    })),
    calendars: tables.calendar.map((row) => ({
      serviceId: required(row, 'service_id'),
      weekdays: WEEKDAYS.map((day) => row[day] === '1'),
      start: parseGtfsDate(required(row, 'start_date')),
      end: parseGtfsDate(required(row, 'end_date')),
    })),
    exceptions: tables.calendar_dates.map((row) => ({
      serviceId: required(row, 'service_id'),
      date: parseGtfsDate(required(row, 'date')),
      added: row.exception_type === '1',
    })),
  };
}
