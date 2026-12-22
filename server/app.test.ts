import { readFile } from 'node:fs/promises';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from './app';
import { buildModel } from './gtfs/import';
import { readGtfsZip } from './gtfs/readZip';

const model = buildModel(readGtfsZip(await readFile('data/raw/gtfs-tramway.zip')), 'test');
const now = () => new Date('2027-01-20T11:00:00Z');
const app = createApp(model, { now });

describe('API', () => {
  it('liste les 6 lignes et les arrêts', async () => {
    const routes = await request(app).get('/api/routes').expect(200);
    expect(routes.body.map((r: { id: string }) => r.id)).toEqual([
      'T1',
      'T2',
      'T3',
      'T4',
      'BW1',
      'BW2',
    ]);
    const stops = await request(app).get('/api/stops').expect(200);
    expect(stops.body).toHaveLength(model.stops.length);
  });

  it('détaille une ligne : 2 directions, 3 types de jour', async () => {
    const { body } = await request(app).get('/api/routes/T1').expect(200);
    expect(body.directions).toHaveLength(2);
    expect(body.directions[0].services).toHaveLength(3);
    expect(body.directions[0].services[0].stops[0].offsetSeconds).toBe(0);
  });

  it('signale la date simulée quand le calendrier est expiré', async () => {
    const { body } = await request(app).get('/api/feed').expect(200);
    expect(body).toMatchObject({
      today: '2027-01-20',
      referenceDate: '2026-06-24',
      simulated: true,
    });
  });

  it('utilise la date forcée', async () => {
    const forced = createApp(model, { now, referenceDate: '2026-06-01' });
    const { body } = await request(forced).get('/api/feed').expect(200);
    expect(body.referenceDate).toBe('2026-06-01');
  });

  it('donne les prochains passages malgré le calendrier expiré', async () => {
    const { body } = await request(app).get('/api/stops/66/departures').expect(200);
    expect(body).toMatchObject({ date: '2026-06-24', stop: { id: '66' } });
    expect(body.departures).toHaveLength(3);
  });

  it('renvoie une liste vide un jour sans service', async () => {
    const { body } = await request(app)
      .get('/api/stops/66/departures?date=2027-01-20&time=12:00')
      .expect(200);
    expect(body.departures).toEqual([]);
  });

  it.each(['date=20-01-2027', 'time=25:00', 'limit=0', 'limit=abc'])('refuse %s', async (query) => {
    const { body } = await request(app).get(`/api/stops/66/departures?${query}`).expect(400);
    expect(body.error.code).toBe('BAD_REQUEST');
  });

  it('renvoie 404 pour un arrêt ou une ligne inconnus', async () => {
    await request(app).get('/api/stops/nope/departures').expect(404);
    await request(app).get('/api/routes/nope').expect(404);
  });
});
