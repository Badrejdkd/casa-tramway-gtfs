import type { Departure, Frequency } from '../../shared/types';
import { activeServiceIds } from './calendar';
import type { GtfsModel } from './model';
import { addDays, DAY_SECONDS, formatClockTime, formatGtfsTime } from './time';

export interface DeparturesQuery {
  stopId: string;
  date: string;
  /** Secondes depuis minuit. */
  seconds: number;
  /** Nombre maximum de passages par ligne et par direction. */
  limit: number;
}

/**
 * Premiers passages à un arrêt à partir de `from` (inclus).
 * Une rame part du terminus à start, start + headway, ... strictement avant end,
 * puis atteint l'arrêt `offset` secondes plus tard.
 */
export function passagesFrom(
  frequencies: Frequency[],
  offset: number,
  from: number,
  limit: number,
): { seconds: number; headwaySeconds: number }[] {
  const passages: { seconds: number; headwaySeconds: number }[] = [];
  for (const { startSeconds, endSeconds, headwaySeconds } of frequencies) {
    const skipped = Math.max(0, Math.ceil((from - offset - startSeconds) / headwaySeconds));
    for (
      let start = startSeconds + skipped * headwaySeconds;
      start < endSeconds && passages.length < limit;
      start += headwaySeconds
    ) {
      passages.push({ seconds: start + offset, headwaySeconds });
    }
  }
  return passages;
}

export function nextDepartures(model: GtfsModel, query: DeparturesQuery): Departure[] {
  const { stopId, date, seconds, limit } = query;
  const groups = new Map<string, Departure[]>();

  // La veille couvre les passages après minuit ; le lendemain, la fin de soirée.
  for (const dayOffset of [-1, 0, 1]) {
    const serviceDate = addDays(date, dayOffset);
    const services = activeServiceIds(model, serviceDate);
    // `from` est exprimé dans l'horloge du jour de service (00:05 devient 24:05 pour la veille).
    const from = seconds - dayOffset * DAY_SECONDS;

    for (const trip of model.trips) {
      if (!services.has(trip.serviceId)) continue;
      // slice : au dernier arrêt, la rame termine sa course, on ne peut pas y monter.
      const stop = trip.stops.slice(0, -1).find((s) => s.stopId === stopId);
      if (!stop) continue;

      const key = `${trip.routeId}|${trip.directionId}`;
      const group = groups.get(key) ?? [];
      groups.set(key, group);
      for (const passage of passagesFrom(trip.frequencies, stop.offsetSeconds, from, limit)) {
        group.push({
          routeId: trip.routeId,
          directionId: trip.directionId,
          headsign: trip.headsign,
          tripId: trip.id,
          serviceDate,
          gtfsTime: formatGtfsTime(passage.seconds),
          clockTime: formatClockTime(passage.seconds),
          minutesUntil: Math.floor((passage.seconds - from) / 60),
          headwaySeconds: passage.headwaySeconds,
        });
      }
    }
  }

  const byTime = (a: Departure, b: Departure) => a.minutesUntil - b.minutesUntil;
  return [...groups.values()].flatMap((group) => group.sort(byTime).slice(0, limit)).sort(byTime);
}
