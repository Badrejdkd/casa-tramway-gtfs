import { describe, expect, it } from 'vitest';
import type { RouteStop, ServicePattern } from '../../api';
import {
  buildTimetable,
  defaultServiceId,
  expandDepartures,
  formatDuration,
  formatHour,
  formatServiceTime,
  hasUniformTravelTimes,
  hourlyFrequencies,
  serviceSpan,
} from './lineStats';

const H = 3600;
const stop = (sequence: number, offsetSeconds: number): RouteStop => ({
  stopId: `S${sequence}`,
  name: `Arrêt ${sequence}`,
  sequence,
  offsetSeconds,
});

/** Départs 22:00, 22:30, 23:00, 23:20, 23:40 ; 30 minutes de trajet. */
const LATE: ServicePattern = {
  serviceId: 'SVC_WEEKDAY',
  tripId: 'T',
  stops: [stop(1, 0), stop(2, 1500), stop(3, 1800)],
  frequencies: [
    { startSeconds: 22 * H, endSeconds: 23 * H, headwaySeconds: 1800 },
    { startSeconds: 23 * H, endSeconds: 24 * H, headwaySeconds: 1200 },
  ],
};

describe('expandDepartures', () => {
  it('exclut la borne de fin, sans doublon entre deux plages', () => {
    expect(expandDepartures(LATE.frequencies).map(formatServiceTime)).toEqual([
      '22:00',
      '22:30',
      '23:00',
      '23:20',
      '23:40',
    ]);
  });

  it('ignore un intervalle nul au lieu de boucler sans fin', () => {
    expect(expandDepartures([{ startSeconds: 0, endSeconds: 10, headwaySeconds: 0 }])).toEqual([]);
  });
});

describe('hourlyFrequencies', () => {
  it('compte les départs par heure et par sens, heures creuses comprises', () => {
    const early: ServicePattern = {
      ...LATE,
      frequencies: [{ startSeconds: 20 * H, endSeconds: 21 * H, headwaySeconds: 1200 }],
    };
    expect(hourlyFrequencies([LATE, early])).toEqual([
      { hour: 20, counts: [0, 3] },
      { hour: 21, counts: [0, 0] },
      { hour: 22, counts: [2, 0] },
      { hour: 23, counts: [3, 0] },
    ]);
  });

  it('renvoie une liste vide sans service', () => {
    expect(hourlyFrequencies([undefined])).toEqual([]);
  });
});

describe('serviceSpan', () => {
  it('va du premier départ à la dernière arrivée, même après minuit', () => {
    expect(serviceSpan(LATE)).toEqual({
      firstDeparture: 22 * H,
      lastDeparture: 23 * H + 2400,
      lastArrival: 24 * H + 600,
      amplitude: 2 * H + 600,
      departureCount: 5,
    });
  });

  it('renvoie null sans fréquence', () => {
    expect(serviceSpan({ ...LATE, frequencies: [] })).toBeNull();
  });
});

describe('buildTimetable', () => {
  it('garde les passages après minuit dans le même jour de service', () => {
    expect(buildTimetable(LATE, 'S2')).toEqual([
      { hour: 22, minutes: [25, 55] },
      { hour: 23, minutes: [25, 45] },
      { hour: 24, minutes: [5] },
    ]);
  });

  it('ne propose aucun départ au dernier arrêt ni à un arrêt inconnu', () => {
    expect(buildTimetable(LATE, 'S3')).toEqual([]);
    expect(buildTimetable(LATE, 'inconnu')).toEqual([]);
  });
});

describe('defaultServiceId', () => {
  const ids = ['SVC_WEEKDAY', 'SVC_SATURDAY', 'SVC_SUNDAY_HOLIDAY'];

  it.each([
    ['2026-06-26', 'SVC_WEEKDAY'],
    ['2026-06-27', 'SVC_SATURDAY'],
    ['2026-06-28', 'SVC_SUNDAY_HOLIDAY'],
  ])('choisit le type de jour du %s', (date, expected) => {
    expect(defaultServiceId(ids, date)).toBe(expected);
  });

  it('prend le premier service si la date ou le type de jour manque', () => {
    expect(defaultServiceId(ids, null)).toBe('SVC_WEEKDAY');
    expect(defaultServiceId(['AUTRE'], '2026-06-27')).toBe('AUTRE');
    expect(defaultServiceId([], '2026-06-27')).toBeNull();
  });
});

describe('formats et qualité', () => {
  it('signale les heures du lendemain', () => {
    expect(formatServiceTime(86_700)).toBe('00:05 (+1)');
    expect(formatHour(24)).toBe('0 h (+1)');
    expect(formatHour(7)).toBe('7 h');
  });

  it('formate les durées', () => {
    expect(formatDuration(2220)).toBe('37 min');
    expect(formatDuration(17 * H + 300)).toBe('17 h 05');
  });

  it('détecte des écarts identiques entre arrêts', () => {
    expect(hasUniformTravelTimes([stop(1, 0), stop(2, 60), stop(3, 120)])).toBe(true);
    expect(hasUniformTravelTimes(LATE.stops)).toBe(false);
  });
});
