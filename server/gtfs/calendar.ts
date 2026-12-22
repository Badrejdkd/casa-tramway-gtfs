import type { GtfsModel } from './model';
import { addDays, weekdayIndex } from './time';

type Calendar = Pick<GtfsModel, 'calendars' | 'exceptions'>;

/** Services actifs un jour donné : calendar.txt, puis corrections de calendar_dates.txt. */
export function activeServiceIds({ calendars, exceptions }: Calendar, date: string): Set<string> {
  const active = new Set(
    calendars
      .filter((c) => c.start <= date && date <= c.end && c.weekdays[weekdayIndex(date)])
      .map((c) => c.serviceId),
  );
  for (const exception of exceptions) {
    if (exception.date !== date) continue;
    if (exception.added) active.add(exception.serviceId);
    else active.delete(exception.serviceId);
  }
  return active;
}

export function regularPeriod({ calendars }: Calendar): { start: string; end: string } {
  if (calendars.length === 0) throw new Error('calendar.txt est vide');
  const starts = calendars.map((c) => c.start).sort();
  const ends = calendars.map((c) => c.end).sort();
  return { start: starts[0], end: ends[ends.length - 1] };
}

/**
 * Date utilisée pour les horaires. Dans l'ordre : la date forcée, la date du jour si le
 * calendrier la couvre, sinon le même jour de semaine dans la dernière semaine couverte.
 */
export function resolveReferenceDate(calendar: Calendar, today: string, forced?: string): string {
  if (forced) return forced;
  const { start, end } = regularPeriod(calendar);
  if (start <= today && today <= end) return today;
  const daysBack = (weekdayIndex(end) - weekdayIndex(today) + 7) % 7;
  return addDays(end, -daysBack);
}
