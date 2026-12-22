export const DAY_SECONDS = 86_400;
export const TIMEZONE = 'Africa/Casablanca';

/** `24:05:00` -> 86700. Les heures GTFS peuvent dépasser 24:00:00. */
export function parseGtfsTime(value: string): number {
  const match = /^(\d{1,3}):([0-5]\d):([0-5]\d)$/.exec(value.trim());
  if (!match) throw new Error(`Heure GTFS invalide : "${value}"`);
  return Number(match[1]) * 3600 + Number(match[2]) * 60 + Number(match[3]);
}

const pad = (n: number) => String(n).padStart(2, '0');

export function formatGtfsTime(seconds: number): string {
  return `${pad(Math.floor(seconds / 3600))}:${pad(Math.floor(seconds / 60) % 60)}:${pad(seconds % 60)}`;
}

/** Heure d'horloge `HH:MM`, ramenée entre 00:00 et 23:59. */
export function formatClockTime(seconds: number): string {
  return formatGtfsTime(seconds % DAY_SECONDS).slice(0, 5);
}

/** `20260531` -> `2026-05-31` */
export function parseGtfsDate(value: string): string {
  const match = /^(\d{4})(\d{2})(\d{2})$/.exec(value);
  if (!match) throw new Error(`Date GTFS invalide : "${value}"`);
  return `${match[1]}-${match[2]}-${match[3]}`;
}

export function isIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

/** Calcul en UTC : une date de calendrier n'a pas de changement d'heure. */
export function addDays(date: string, days: number): string {
  const result = new Date(`${date}T00:00:00Z`);
  result.setUTCDate(result.getUTCDate() + days);
  return result.toISOString().slice(0, 10);
}

/** 0 = lundi ... 6 = dimanche, comme l'ordre des colonnes de calendar.txt. */
export function weekdayIndex(date: string): number {
  return (new Date(`${date}T00:00:00Z`).getUTCDay() + 6) % 7;
}

/** Date et heure à Casablanca, quel que soit le fuseau du serveur. */
export function casablancaNow(now: Date): { date: string; seconds: number } {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now);
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? '';
  return {
    date: `${get('year')}-${get('month')}-${get('day')}`,
    seconds: parseGtfsTime(`${get('hour')}:${get('minute')}:${get('second')}`),
  };
}
