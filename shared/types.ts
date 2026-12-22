/**
 * Contrat partagé entre l'API et le front.
 * Toute modification passe par une issue validée par les 4 membres.
 */

/** Date au format AAAA-MM-JJ, dans le fuseau Africa/Casablanca. */
export type IsoDate = string;

export type RouteMode = 'tram' | 'busway';
export type DirectionId = 0 | 1;

export interface TransitRoute {
  id: string;
  shortName: string;
  longName: string;
  mode: RouteMode;
  /** Couleurs CSS, `#` compris. */
  color: string;
  textColor: string;
}

export interface Stop {
  id: string;
  name: string;
  lat: number;
  lon: number;
  wheelchairAccessible: boolean;
  /** Lignes qui desservent l'arrêt. */
  routeIds: string[];
  /** Vrai si les rames y terminent toujours leur course : aucun départ possible. */
  arrivalOnly: boolean;
}

export interface RouteStop {
  stopId: string;
  name: string;
  sequence: number;
  /** Temps de parcours depuis le premier arrêt, en secondes. */
  offsetSeconds: number;
}

export interface Frequency {
  /** Secondes depuis le début du jour de service ; peut dépasser 86 400. */
  startSeconds: number;
  /** Borne exclue. */
  endSeconds: number;
  headwaySeconds: number;
}

/** Offre d'une direction pour un type de jour (semaine, samedi, dimanche et fêtes). */
export interface ServicePattern {
  serviceId: string;
  tripId: string;
  stops: RouteStop[];
  frequencies: Frequency[];
}

export interface RouteDirection {
  directionId: DirectionId;
  headsign: string;
  services: ServicePattern[];
}

export interface RouteDetail extends TransitRoute {
  directions: RouteDirection[];
}

export interface RouteShape {
  routeId: string;
  directionId: DirectionId;
  /** Points [latitude, longitude], dans l'ordre attendu par Leaflet. */
  points: [number, number][];
}

export interface Departure {
  routeId: string;
  directionId: DirectionId;
  headsign: string;
  tripId: string;
  /** Jour de service : à 00:05, c'est encore la veille. */
  serviceDate: IsoDate;
  /** Heure GTFS relative au jour de service, ex. `24:05:00`. */
  gtfsTime: string;
  /** Heure affichable, ex. `00:05`. */
  clockTime: string;
  minutesUntil: number;
  headwaySeconds: number;
}

export interface DeparturesResponse {
  stop: Stop;
  /** Instant utilisé pour le calcul. */
  date: IsoDate;
  time: string;
  departures: Departure[];
}

export interface FeedInfo {
  official: false;
  source: string;
  timezone: string;
  /** Période de `calendar.txt` : la seule où tous les types de jour circulent. */
  regularService: { start: IsoDate; end: IsoDate };
  /** Dernière date citée dans `calendar_dates.txt`. */
  lastExceptionDate: IsoDate | null;
  today: IsoDate;
  /** Date utilisée par défaut pour les horaires. */
  referenceDate: IsoDate;
  /** Vrai si `referenceDate` remplace la date du jour. */
  simulated: boolean;
}

export interface ApiErrorBody {
  error: { code: 'NOT_FOUND' | 'BAD_REQUEST' | 'INTERNAL'; message: string };
}
