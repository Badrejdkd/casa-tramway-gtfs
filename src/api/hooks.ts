import type {
  DeparturesResponse,
  FeedInfo,
  RouteDetail,
  RouteShape,
  Stop,
  TransitRoute,
} from '../../shared/types';
import { useApi } from './useApi';

const isEmptyList = (list: unknown[]) => list.length === 0;

export const useFeedInfo = () => useApi<FeedInfo>('/feed');

export const useRoutes = () => useApi<TransitRoute[]>('/routes', { isEmpty: isEmptyList });

export const useRoute = (routeId: string) =>
  useApi<RouteDetail>(`/routes/${encodeURIComponent(routeId)}`);

export const useShapes = () => useApi<RouteShape[]>('/shapes', { isEmpty: isEmptyList });

export const useStops = () => useApi<Stop[]>('/stops', { isEmpty: isEmptyList });

export interface DeparturesOptions {
  /** AAAA-MM-JJ ; par défaut, la date de référence de l'API. */
  date?: string;
  /** HH:MM ; par défaut, l'heure actuelle à Casablanca. */
  time?: string;
  /** Passages par ligne et par direction (3 par défaut). */
  limit?: number;
  refreshMs?: number;
}

/** Prochains passages. `stopId` à null tant qu'aucun arrêt n'est choisi. */
export function useDepartures(stopId: string | null, options: DeparturesOptions = {}) {
  const { date, time, limit, refreshMs } = options;
  const params = new URLSearchParams();
  if (date) params.set('date', date);
  if (time) params.set('time', time);
  if (limit) params.set('limit', String(limit));
  const query = params.size > 0 ? `?${params}` : '';
  const path = stopId === null ? null : `/stops/${encodeURIComponent(stopId)}/departures${query}`;
  return useApi<DeparturesResponse>(path, {
    isEmpty: (response) => response.departures.length === 0,
    refreshMs,
  });
}
