import type {
  DirectionId,
  Frequency,
  RouteShape,
  RouteStop,
  Stop,
  TransitRoute,
} from '../../shared/types';

export interface Trip {
  id: string;
  routeId: string;
  serviceId: string;
  directionId: DirectionId;
  headsign: string;
  stops: RouteStop[];
  frequencies: Frequency[];
}

export interface ServiceCalendar {
  serviceId: string;
  /** Lundi en premier. */
  weekdays: boolean[];
  start: string;
  end: string;
}

export interface CalendarException {
  serviceId: string;
  date: string;
  added: boolean;
}

/** Contenu de data/gtfs.json. */
export interface GtfsModel {
  source: string;
  routes: TransitRoute[];
  stops: Stop[];
  trips: Trip[];
  shapes: RouteShape[];
  calendars: ServiceCalendar[];
  exceptions: CalendarException[];
}
