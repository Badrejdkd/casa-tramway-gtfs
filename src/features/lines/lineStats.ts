import type { Frequency, RouteDirection, RouteStop, ServicePattern } from '../../api';

const HOUR_SECONDS = 3600;

const SERVICE_LABELS: Record<string, string> = {
  SVC_WEEKDAY: 'Lundi à vendredi',
  SVC_SATURDAY: 'Samedi',
  SVC_SUNDAY_HOLIDAY: 'Dimanche et fêtes',
};

export const serviceLabel = (serviceId: string) => SERVICE_LABELS[serviceId] ?? serviceId;

/** Types de jour présents dans au moins une direction, sans doublon. */
export function listServiceIds(directions: RouteDirection[]): string[] {
  return [...new Set(directions.flatMap((d) => d.services.map((s) => s.serviceId)))];
}

/** Type de jour d'une date AAAA-MM-JJ, d'après le seul jour de semaine (fériés non détectés). */
export function defaultServiceId(serviceIds: string[], date: string | null): string | null {
  if (date !== null) {
    const day = new Date(`${date}T00:00:00Z`).getUTCDay();
    const expected = day === 0 ? 'SVC_SUNDAY_HOLIDAY' : day === 6 ? 'SVC_SATURDAY' : 'SVC_WEEKDAY';
    if (serviceIds.includes(expected)) return expected;
  }
  return serviceIds[0] ?? null;
}

export function findPattern(
  direction: RouteDirection | undefined,
  serviceId: string | null,
): ServicePattern | undefined {
  return direction?.services.find((s) => s.serviceId === serviceId);
}

/**
 * Tous les départs, en secondes depuis le début du jour de service, décalés de `offset`.
 * Même règle que l'API : start, start + headway, ... strictement avant end.
 */
export function expandDepartures(frequencies: Frequency[], offset = 0): number[] {
  const departures: number[] = [];
  for (const { startSeconds, endSeconds, headwaySeconds } of frequencies) {
    if (headwaySeconds <= 0) continue;
    for (let time = startSeconds; time < endSeconds; time += headwaySeconds) {
      departures.push(time + offset);
    }
  }
  return departures.sort((a, b) => a - b);
}

export interface HourlyFrequency {
  /** Heure du jour de service ; 24 correspond à minuit le lendemain. */
  hour: number;
  /** Nombre de départs du terminus, dans l'ordre des directions reçues. */
  counts: number[];
}

/** Départs du terminus par tranche d'une heure, sans trou entre la première et la dernière. */
export function hourlyFrequencies(patterns: (ServicePattern | undefined)[]): HourlyFrequency[] {
  const hours = patterns.map((pattern) =>
    expandDepartures(pattern?.frequencies ?? []).map((time) => Math.floor(time / HOUR_SECONDS)),
  );
  const all = hours.flat();
  if (all.length === 0) return [];
  const first = Math.min(...all);
  const last = Math.max(...all);
  return Array.from({ length: last - first + 1 }, (_, index) => {
    const hour = first + index;
    return { hour, counts: hours.map((list) => list.filter((h) => h === hour).length) };
  });
}

export const travelSeconds = (stops: RouteStop[]) => stops.at(-1)?.offsetSeconds ?? 0;

export interface ServiceSpan {
  firstDeparture: number;
  lastDeparture: number;
  /** Arrivée de la dernière rame au terminus ; peut dépasser 24 h. */
  lastArrival: number;
  /** Durée entre le premier départ et la dernière arrivée. */
  amplitude: number;
  departureCount: number;
}

export function serviceSpan(pattern: ServicePattern | undefined): ServiceSpan | null {
  if (!pattern) return null;
  const departures = expandDepartures(pattern.frequencies);
  if (departures.length === 0) return null;
  const firstDeparture = departures[0];
  const lastDeparture = departures[departures.length - 1];
  const lastArrival = lastDeparture + travelSeconds(pattern.stops);
  return {
    firstDeparture,
    lastDeparture,
    lastArrival,
    amplitude: lastArrival - firstDeparture,
    departureCount: departures.length,
  };
}

export interface TimetableRow {
  hour: number;
  minutes: number[];
}

/** Grille horaire d'un arrêt : minutes de passage regroupées par heure de service. */
export function buildTimetable(pattern: ServicePattern, stopId: string): TimetableRow[] {
  // Au dernier arrêt, la rame termine sa course : aucun départ.
  const stop = pattern.stops.slice(0, -1).find((s) => s.stopId === stopId);
  if (!stop) return [];
  const rows = new Map<number, number[]>();
  for (const time of expandDepartures(pattern.frequencies, stop.offsetSeconds)) {
    const hour = Math.floor(time / HOUR_SECONDS);
    const minutes = rows.get(hour) ?? [];
    minutes.push(Math.floor((time % HOUR_SECONDS) / 60));
    rows.set(hour, minutes);
  }
  return [...rows].map(([hour, minutes]) => ({ hour, minutes }));
}

/** Vrai si tous les écarts entre arrêts sont égaux : signe de temps estimés, non mesurés. */
export function hasUniformTravelTimes(stops: RouteStop[]): boolean {
  if (stops.length < 3) return false;
  const gaps = stops.slice(1).map((stop, i) => stop.offsetSeconds - stops[i].offsetSeconds);
  return gaps.every((gap) => gap === gaps[0]);
}

const pad = (n: number) => String(n).padStart(2, '0');

/** `7` -> `7 h` ; `24` -> `0 h (+1)`, car le service continue après minuit. */
export const formatHour = (hour: number) => `${hour % 24} h${hour >= 24 ? ' (+1)' : ''}`;

/** `86700` -> `00:05 (+1)` */
export function formatServiceTime(seconds: number): string {
  const hour = Math.floor(seconds / HOUR_SECONDS);
  const minute = Math.floor((seconds % HOUR_SECONDS) / 60);
  return `${pad(hour % 24)}:${pad(minute)}${hour >= 24 ? ' (+1)' : ''}`;
}

/** `62640` -> `17 h 24` ; `2220` -> `37 min` */
export function formatDuration(seconds: number): string {
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes} min`;
  return `${Math.floor(minutes / 60)} h ${pad(minutes % 60)}`;
}
