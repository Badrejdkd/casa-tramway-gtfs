import express, { type ErrorRequestHandler, type Response } from 'express';
import type {
  ApiErrorBody,
  DeparturesResponse,
  FeedInfo,
  RouteDetail,
  RouteShape,
  Stop,
  TransitRoute,
} from '../shared/types';
import { regularPeriod, resolveReferenceDate } from './gtfs/calendar';
import { nextDepartures } from './gtfs/departures';
import type { GtfsModel } from './gtfs/model';
import { casablancaNow, formatClockTime, isIsoDate, parseGtfsTime, TIMEZONE } from './gtfs/time';

export interface AppOptions {
  /** Date forcée (variable GTFS_REFERENCE_DATE). */
  referenceDate?: string;
  /** Horloge remplaçable dans les tests. */
  now?: () => Date;
}

const DEFAULT_LIMIT = 3;
const MAX_LIMIT = 20;

function sendError(
  res: Response<ApiErrorBody>,
  status: number,
  code: ApiErrorBody['error']['code'],
  message: string,
) {
  res.status(status).json({ error: { code, message } });
}

function toRouteDetail(model: GtfsModel, route: TransitRoute): RouteDetail {
  const directions = ([0, 1] as const).flatMap((directionId) => {
    const trips = model.trips.filter(
      (t) => t.routeId === route.id && t.directionId === directionId,
    );
    if (trips.length === 0) return [];
    return [
      {
        directionId,
        headsign: trips[0].headsign,
        services: trips.map(({ id, serviceId, stops, frequencies }) => ({
          tripId: id,
          serviceId,
          stops,
          frequencies,
        })),
      },
    ];
  });
  return { ...route, directions };
}

export function createApp(model: GtfsModel, options: AppOptions = {}) {
  const now = options.now ?? (() => new Date());
  const referenceDate = (today: string) =>
    resolveReferenceDate(model, today, options.referenceDate);

  const app = express();
  const api = express.Router();

  api.get('/feed', (_req, res: Response<FeedInfo>) => {
    const today = casablancaNow(now()).date;
    const reference = referenceDate(today);
    res.json({
      official: false,
      source: model.source,
      timezone: TIMEZONE,
      regularService: regularPeriod(model),
      lastExceptionDate:
        model.exceptions
          .map((e) => e.date)
          .sort()
          .at(-1) ?? null,
      today,
      referenceDate: reference,
      simulated: reference !== today,
    });
  });

  api.get('/routes', (_req, res: Response<TransitRoute[]>) => {
    res.json(model.routes);
  });

  api.get('/routes/:id', (req, res: Response<RouteDetail | ApiErrorBody>) => {
    const route = model.routes.find((r) => r.id === req.params.id);
    if (!route) return sendError(res, 404, 'NOT_FOUND', `Ligne inconnue : ${req.params.id}`);
    res.json(toRouteDetail(model, route));
  });

  api.get('/shapes', (_req, res: Response<RouteShape[]>) => {
    res.json(model.shapes);
  });

  api.get('/stops', (_req, res: Response<Stop[]>) => {
    res.json(model.stops);
  });

  api.get('/stops/:id/departures', (req, res: Response<DeparturesResponse | ApiErrorBody>) => {
    const stop = model.stops.find((s) => s.id === req.params.id);
    if (!stop) return sendError(res, 404, 'NOT_FOUND', `Arrêt inconnu : ${req.params.id}`);

    const current = casablancaNow(now());
    const date = req.query.date ?? referenceDate(current.date);
    if (typeof date !== 'string' || !isIsoDate(date)) {
      return sendError(res, 400, 'BAD_REQUEST', 'date attendue au format AAAA-MM-JJ');
    }
    const time = req.query.time ?? formatClockTime(current.seconds);
    if (typeof time !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) {
      return sendError(res, 400, 'BAD_REQUEST', 'time attendue au format HH:MM');
    }
    const limit = Number(req.query.limit ?? DEFAULT_LIMIT);
    if (!Number.isInteger(limit) || limit < 1 || limit > MAX_LIMIT) {
      return sendError(res, 400, 'BAD_REQUEST', `limit attendue entre 1 et ${MAX_LIMIT}`);
    }

    const seconds = parseGtfsTime(`${time}:00`);
    res.json({
      stop,
      date,
      time,
      departures: nextDepartures(model, { stopId: stop.id, date, seconds, limit }),
    });
  });

  app.use('/api', api);
  app.use((_req, res) => sendError(res, 404, 'NOT_FOUND', 'Route inconnue'));

  // Express reconnaît un gestionnaire d'erreurs à ses 4 paramètres.
  const onError: ErrorRequestHandler = (error, _req, res, next) => {
    if (res.headersSent) return next(error);
    process.stderr.write(`${error instanceof Error ? error.stack : String(error)}\n`);
    sendError(res, 500, 'INTERNAL', 'Erreur interne');
  };
  app.use(onError);
  return app;
}
