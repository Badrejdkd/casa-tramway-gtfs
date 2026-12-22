import { readFile } from 'node:fs/promises';
import { describe, expect, it } from 'vitest';
import { activeServiceIds, resolveReferenceDate } from './calendar';
import { nextDepartures, passagesFrom } from './departures';
import { buildModel } from './import';
import { checkQuality } from './quality';
import { readGtfsZip } from './readZip';
import { casablancaNow, formatClockTime, formatGtfsTime, isIsoDate, parseGtfsTime } from './time';

// Les tests utilisent la vraie archive versionnée.
const tables = readGtfsZip(await readFile('data/raw/gtfs-tramway.zip'));
const model = buildModel(tables, 'test');
const at = (time: string) => parseGtfsTime(`${time}:00`);

describe('heures et dates', () => {
  it('accepte les heures GTFS après minuit', () => {
    expect(parseGtfsTime('24:09:00')).toBe(86_940);
    expect(formatGtfsTime(86_940)).toBe('24:09:00');
    expect(formatClockTime(86_940)).toBe('00:09');
  });

  it('refuse une heure ou une date invalide', () => {
    expect(() => parseGtfsTime('7h30')).toThrow('Heure GTFS invalide');
    expect(isIsoDate('2026-02-30')).toBe(false);
  });

  it('donne le jour de Casablanca, pas celui du serveur', () => {
    expect(casablancaNow(new Date('2026-07-01T23:30:00Z'))).toEqual({
      date: '2026-07-02',
      seconds: at('00:30'),
    });
  });
});

describe('fuseau du Maroc', () => {
  it('est à UTC+0 depuis le 20/09/2026 (en cas d’échec : mettre Node.js à jour)', () => {
    expect(casablancaNow(new Date('2027-01-20T12:00:00Z')).seconds).toBe(at('12:00'));
  });
});

describe('calendrier', () => {
  it('distingue semaine, samedi et dimanche', () => {
    expect([...activeServiceIds(model, '2026-06-16')]).toEqual(['SVC_WEEKDAY']);
    expect([...activeServiceIds(model, '2026-06-20')]).toEqual(['SVC_SATURDAY']);
    expect([...activeServiceIds(model, '2026-06-21')]).toEqual(['SVC_SUNDAY_HOLIDAY']);
  });

  it('applique calendar_dates un jour férié en semaine', () => {
    expect([...activeServiceIds(model, '2026-06-17')]).toEqual(['SVC_SUNDAY_HOLIDAY']);
  });

  it('ne trouve aucun service un jour de semaine hors période', () => {
    expect(activeServiceIds(model, '2027-01-20').size).toBe(0);
  });

  it('remplace une date expirée par le même jour de la dernière semaine', () => {
    expect(resolveReferenceDate(model, '2026-06-16')).toBe('2026-06-16');
    expect(resolveReferenceDate(model, '2027-01-20')).toBe('2026-06-24'); // mercredi
    expect(resolveReferenceDate(model, '2027-01-23')).toBe('2026-06-27'); // samedi
    expect(resolveReferenceDate(model, '2027-01-20', '2026-06-01')).toBe('2026-06-01');
  });
});

describe('passagesFrom', () => {
  const frequencies = [
    { startSeconds: 0, endSeconds: 1200, headwaySeconds: 600 },
    { startSeconds: 1200, endSeconds: 1500, headwaySeconds: 300 },
  ];
  const seconds = (from: number, offset = 0) =>
    passagesFrom(frequencies, offset, from, 10).map((p) => p.seconds);

  it('exclut la fin de plage, sans doublon entre deux plages', () => {
    expect(seconds(0)).toEqual([0, 600, 1200]);
  });

  it('inclut un passage à l’instant demandé et ajoute le temps de parcours', () => {
    expect(seconds(660, 60)).toEqual([660, 1260]);
    expect(seconds(661, 60)).toEqual([1260]);
  });
});

describe('nextDepartures', () => {
  it('calcule les premiers départs de T1 un mardi', () => {
    // Arrêt 66 : terminus Sidi Moumen. Premier départ 06:47, puis toutes les 15 minutes.
    const departures = nextDepartures(model, {
      stopId: '66',
      date: '2026-06-16',
      seconds: at('06:00'),
      limit: 3,
    });
    expect(departures.map((d) => d.clockTime)).toEqual(['06:47', '07:02', '07:12']);
    expect(departures[0].minutesUntil).toBe(47);
  });

  it('rattache un passage de 00:05 au service de la veille', () => {
    // Arrêt 47 : 35e arrêt de T1, 34 minutes après le départ. Dernière rame à 23:32.
    const [first] = nextDepartures(model, {
      stopId: '47',
      date: '2026-06-17',
      seconds: at('00:05'),
      limit: 1,
    });
    expect(first).toMatchObject({
      serviceDate: '2026-06-16',
      gtfsTime: '24:06:00',
      clockTime: '00:06',
      minutesUntil: 1,
    });
  });

  it('propose le service du lendemain en fin de soirée', () => {
    const [first] = nextDepartures(model, {
      stopId: '66',
      date: '2026-06-15',
      seconds: at('23:50'),
      limit: 1,
    });
    expect(first).toMatchObject({ serviceDate: '2026-06-16', clockTime: '06:47' });
  });

  it('ne propose aucun départ au terminus d’arrivée', () => {
    const query = { date: '2026-06-16', seconds: at('12:00'), limit: 3 };
    const directions = nextDepartures(model, { ...query, stopId: '99' }).map((d) => d.directionId);
    expect(new Set(directions)).toEqual(new Set([1]));
  });

  it('applique la limite à chaque ligne et direction', () => {
    // Arrêt 61 : correspondance T1 / T2, soit 4 couples ligne + direction.
    const departures = nextDepartures(model, {
      stopId: '61',
      date: '2026-06-16',
      seconds: at('12:00'),
      limit: 2,
    });
    expect(departures).toHaveLength(8);
    const minutes = departures.map((d) => d.minutesUntil);
    expect(minutes).toEqual(minutes.toSorted((a, b) => a - b));
  });
});

describe('import et qualité', () => {
  it('arrête l’import si un trajet cite un arrêt inconnu', () => {
    const broken = { ...tables, stops: tables.stops.slice(1) };
    expect(() => buildModel(broken, 'test')).toThrow('Arrêt inconnu');
  });

  it('signale un arrêt orphelin', () => {
    const extra = { ...tables.stops[0], stop_id: 'X', stop_name: 'Fantôme' };
    const changed = { ...tables, stops: [...tables.stops, extra] };
    expect(checkQuality(changed, buildModel(changed, 'test')).orphanStops).toEqual(['X']);
    expect(checkQuality(tables, model).orphanStops).toEqual([]);
  });

  it('repère les dernières rames qui arrivent après minuit', () => {
    expect(checkQuality(tables, model).tripsEndingAfterMidnight).toContainEqual({
      tripId: 'T1_0_WEEKDAY',
      lastArrival: '24:09:00',
    });
  });
});
