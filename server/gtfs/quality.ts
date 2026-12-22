import { activeServiceIds, regularPeriod } from './calendar';
import type { GtfsModel } from './model';
import type { GtfsTables } from './readZip';
import { addDays, DAY_SECONDS, formatGtfsTime, parseGtfsTime } from './time';

export interface QualityReport {
  counts: Record<string, number>;
  orphanStops: string[];
  duplicateStopNames: string[];
  arrivalOnlyStops: string[];
  tripsWithoutFrequency: string[];
  /** Trous ou chevauchements entre deux plages de fréquence consécutives. */
  frequencyBreaks: string[];
  rawTimesAfterMidnight: number;
  /** Trajets dont la dernière rame arrive après 24:00:00. */
  tripsEndingAfterMidnight: { tripId: string; lastArrival: string }[];
  /** Trajets où tous les temps entre arrêts sont identiques : durée estimée, pas mesurée. */
  tripsWithUniformTimes: string[];
  regularPeriod: { start: string; end: string };
  lastExceptionDate: string | null;
  /** Jours sans aucun service entre la première et la dernière date citées par le flux. */
  daysWithoutService: number;
  daysInFeed: number;
}

function lastArrival(trip: GtfsModel['trips'][number]): number {
  const lastStarts = trip.frequencies.map(({ startSeconds, endSeconds, headwaySeconds }) => {
    const runs = Math.ceil((endSeconds - startSeconds) / headwaySeconds);
    return startSeconds + (runs - 1) * headwaySeconds;
  });
  return Math.max(0, ...lastStarts) + trip.stops[trip.stops.length - 1].offsetSeconds;
}

function hasUniformTimes(trip: GtfsModel['trips'][number]): boolean {
  const gaps = trip.stops
    .slice(1)
    .map((stop, index) => stop.offsetSeconds - trip.stops[index].offsetSeconds);
  return gaps.length > 1 && new Set(gaps).size === 1;
}

export function checkQuality(tables: GtfsTables, model: GtfsModel): QualityReport {
  const nameCounts = new Map<string, number>();
  for (const { name } of model.stops) nameCounts.set(name, (nameCounts.get(name) ?? 0) + 1);

  const period = regularPeriod(model);
  const dates = [period.start, period.end, ...model.exceptions.map((e) => e.date)].sort();
  const lastDate = dates[dates.length - 1];
  let daysInFeed = 0;
  let daysWithoutService = 0;
  for (let date = dates[0]; date <= lastDate; date = addDays(date, 1)) {
    daysInFeed += 1;
    if (activeServiceIds(model, date).size === 0) daysWithoutService += 1;
  }

  return {
    counts: Object.fromEntries(Object.entries(tables).map(([name, rows]) => [name, rows.length])),
    orphanStops: model.stops.filter((s) => s.routeIds.length === 0).map((s) => s.id),
    duplicateStopNames: [...nameCounts].filter(([, count]) => count > 1).map(([name]) => name),
    arrivalOnlyStops: model.stops.filter((s) => s.arrivalOnly).map((s) => `${s.name} (${s.id})`),
    tripsWithoutFrequency: model.trips.filter((t) => t.frequencies.length === 0).map((t) => t.id),
    frequencyBreaks: model.trips.flatMap((trip) =>
      trip.frequencies
        .slice(1)
        .filter((f, index) => f.startSeconds !== trip.frequencies[index].endSeconds)
        .map((f) => `${trip.id} à ${formatGtfsTime(f.startSeconds)}`),
    ),
    rawTimesAfterMidnight: tables.stop_times.filter(
      (row) => parseGtfsTime(row.departure_time) >= DAY_SECONDS,
    ).length,
    tripsEndingAfterMidnight: model.trips
      .map((trip) => ({ tripId: trip.id, seconds: lastArrival(trip) }))
      .filter(({ seconds }) => seconds >= DAY_SECONDS)
      .map(({ tripId, seconds }) => ({ tripId, lastArrival: formatGtfsTime(seconds) })),
    tripsWithUniformTimes: model.trips.filter(hasUniformTimes).map((t) => t.id),
    regularPeriod: period,
    lastExceptionDate:
      model.exceptions
        .map((e) => e.date)
        .sort()
        .at(-1) ?? null,
    daysInFeed,
    daysWithoutService,
  };
}

export function toMarkdown(report: QualityReport, source: string): string {
  const list = (items: string[]) => (items.length ? items.join(', ') : 'aucun');
  const { counts, regularPeriod: period } = report;
  return `# Qualité des données GTFS

> Fichier généré par \`npm run gtfs:import\`. Ne pas modifier à la main.
> Source : ${source}

## Volumes

| Fichier | Lignes |
| --- | --- |
${Object.entries(counts)
  .map(([name, count]) => `| \`${name}.txt\` | ${count} |`)
  .join('\n')}

## Contrôles

| Contrôle | Résultat |
| --- | --- |
| Arrêts orphelins (desservis par aucun trajet) | ${list(report.orphanStops)} |
| Noms d'arrêt en double | ${list(report.duplicateStopNames)} |
| Arrêts d'arrivée seulement (aucun départ possible) | ${list(report.arrivalOnlyStops)} |
| Trajets sans fréquence | ${list(report.tripsWithoutFrequency)} |
| Trous ou chevauchements dans les fréquences | ${list(report.frequencyBreaks)} |
| Horaires bruts >= 24:00:00 dans \`stop_times.txt\` | ${report.rawTimesAfterMidnight} |
| Trajets dont la dernière rame arrive après minuit | ${report.tripsEndingAfterMidnight.length} sur ${counts.trips} |
| Trajets à temps inter-arrêts tous identiques | ${report.tripsWithUniformTimes.length} sur ${counts.trips} |

## Calendrier

- Service régulier (\`calendar.txt\`) : du ${period.start} au ${period.end}.
- Dernière exception (\`calendar_dates.txt\`) : ${report.lastExceptionDate ?? 'aucune'}.
- Jours sans aucun service : ${report.daysWithoutService} sur ${report.daysInFeed}. Hors de la période régulière, seules les dates ajoutées par \`calendar_dates.txt\` circulent.

## Dernières arrivées après minuit

| Trajet | Heure GTFS |
| --- | --- |
${report.tripsEndingAfterMidnight.map((t) => `| ${t.tripId} | ${t.lastArrival} |`).join('\n')}
`;
}
