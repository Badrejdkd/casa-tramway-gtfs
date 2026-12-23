import { describe, expect, it } from 'vitest';
import type { RouteShape, Stop } from '../../api';
import {
  calculateDistanceMeters,
  filterShapesByRoutes,
  filterStopsByRoutes,
  findNearbyStops,
  formatDistance,
} from './mapUtils';

const SAMPLE_SHAPES: RouteShape[] = [
  {
    routeId: 'T1',
    directionId: 0,
    points: [
      [33.59, -7.61],
      [33.58, -7.62],
    ],
  },
  {
    routeId: 'T2',
    directionId: 0,
    points: [
      [33.57, -7.58],
      [33.56, -7.59],
    ],
  },
  {
    routeId: 'BW1',
    directionId: 1,
    points: [
      [33.55, -7.65],
      [33.54, -7.66],
    ],
  },
];

const SAMPLE_STOPS: Stop[] = [
  {
    id: 'S1',
    name: 'Place Mohammed V',
    lat: 33.5906,
    lon: -7.6186,
    wheelchairAccessible: true,
    routeIds: ['T1'],
    arrivalOnly: false,
  },
  {
    id: 'S2',
    name: 'Abdelmoumen',
    lat: 33.5782,
    lon: -7.6256,
    wheelchairAccessible: true,
    routeIds: ['T1', 'T2'],
    arrivalOnly: false,
  },
  {
    id: 'S3',
    name: 'Aïn Diab',
    lat: 33.5975,
    lon: -7.6742,
    wheelchairAccessible: true,
    routeIds: ['T2'],
    arrivalOnly: false,
  },
];

describe('filterShapesByRoutes', () => {
  it('retourne tous les tracés quand aucune ligne n’est sélectionnée', () => {
    expect(filterShapesByRoutes(SAMPLE_SHAPES, [])).toHaveLength(3);
  });

  it('ne conserve que les tracés des lignes sélectionnées', () => {
    const filtered = filterShapesByRoutes(SAMPLE_SHAPES, ['T1', 'BW1']);
    expect(filtered.map((shape) => shape.routeId)).toEqual(['T1', 'BW1']);
  });

  it('retourne une liste vide si aucune ligne ne correspond', () => {
    expect(filterShapesByRoutes(SAMPLE_SHAPES, ['INCONNUE'])).toEqual([]);
  });
});

describe('filterStopsByRoutes', () => {
  it('retourne tous les arrêts quand aucune ligne n’est sélectionnée', () => {
    expect(filterStopsByRoutes(SAMPLE_STOPS, [])).toHaveLength(3);
  });

  it('conserve les arrêts desservis par au moins une ligne sélectionnée', () => {
    const filtered = filterStopsByRoutes(SAMPLE_STOPS, ['T1']);
    expect(filtered.map((stop) => stop.id)).toEqual(['S1', 'S2']);
  });
});

describe('calculateDistanceMeters', () => {
  it('retourne 0 pour deux coordonnées identiques', () => {
    const point = { lat: 33.5731, lon: -7.5898 };
    expect(calculateDistanceMeters(point, point)).toBe(0);
  });

  it('calcule une distance cohérente entre deux arrêts de Casablanca', () => {
    const distance = calculateDistanceMeters(
      { lat: 33.5906, lon: -7.6186 },
      { lat: 33.5782, lon: -7.6256 },
    );
    expect(distance).toBeGreaterThan(1400);
    expect(distance).toBeLessThan(1700);
  });
});

describe('findNearbyStops', () => {
  it('trie les arrêts du plus proche au plus éloigné et applique la limite', () => {
    const nearby = findNearbyStops(SAMPLE_STOPS, { lat: 33.5785, lon: -7.625 }, 2);
    expect(nearby.map((item) => item.stop.id)).toEqual(['S2', 'S1']);
    expect(nearby[0].distanceMeters).toBeLessThan(nearby[1].distanceMeters);
  });

  it('retourne une liste vide si la limite est nulle ou négative', () => {
    expect(findNearbyStops(SAMPLE_STOPS, { lat: 33.5785, lon: -7.625 }, 0)).toEqual([]);
  });
});

describe('formatDistance', () => {
  it('affiche les distances inférieures à 1 km en mètres', () => {
    expect(formatDistance(348.6)).toBe('349 m');
  });

  it('affiche les distances à partir de 1 km en kilomètres avec virgule', () => {
    expect(formatDistance(1450)).toBe('1,5 km');
  });
});
