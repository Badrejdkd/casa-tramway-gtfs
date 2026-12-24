// @vitest-environment jsdom
import type { ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import type { RouteShape, Stop, TransitRoute } from '../../api';
import { TransitMap } from './TransitMap';

const setViewMock = vi.fn();

vi.mock('react-leaflet', () => ({
  MapContainer: ({ children }: { children: ReactNode }) => (
    <div data-testid="leaflet-map">{children}</div>
  ),
  TileLayer: () => <div data-testid="leaflet-tiles" />,
  Polyline: ({ pathOptions }: { pathOptions?: { color?: string } }) => (
    <div data-testid="leaflet-polyline" data-color={pathOptions?.color ?? ''} />
  ),
  CircleMarker: ({
    center,
    pathOptions,
    children,
  }: {
    center: [number, number];
    pathOptions?: { color?: string };
    children?: ReactNode;
  }) => (
    <div
      data-testid="leaflet-marker"
      data-center={`${center[0]},${center[1]}`}
      data-color={pathOptions?.color ?? ''}
    >
      {children}
    </div>
  ),
  Popup: ({ children }: { children: ReactNode }) => (
    <div data-testid="leaflet-popup">{children}</div>
  ),
  useMap: () => ({ setView: setViewMock }),
}));

const SAMPLE_ROUTES: TransitRoute[] = [
  {
    id: 'T1',
    shortName: 'T1',
    longName: 'Sidi Moumen - Lissasfa',
    mode: 'tram',
    color: '#c8102e',
    textColor: '#ffffff',
  },
  {
    id: 'T2',
    shortName: 'T2',
    longName: 'Sidi Bernoussi - Ain Diab',
    mode: 'tram',
    color: '#0057b8',
    textColor: '#ffffff',
  },
];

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
];

const SAMPLE_STOPS: Stop[] = [
  {
    id: '66',
    name: 'Place Mohammed V',
    lat: 33.5906,
    lon: -7.6186,
    wheelchairAccessible: true,
    routeIds: ['T1'],
    arrivalOnly: false,
  },
  {
    id: '72',
    name: 'Abdelmoumen',
    lat: 33.5782,
    lon: -7.6256,
    wheelchairAccessible: false,
    routeIds: ['T1', 'T2'],
    arrivalOnly: false,
  },
];

describe('TransitMap', () => {
  it('affiche les tracés des lignes avec leurs couleurs GTFS', () => {
    render(
      <MemoryRouter>
        <TransitMap routes={SAMPLE_ROUTES} shapes={SAMPLE_SHAPES} stops={SAMPLE_STOPS} />
      </MemoryRouter>,
    );

    const polylines = screen.getAllByTestId('leaflet-polyline');
    expect(polylines).toHaveLength(2);
    expect(polylines[0]).toHaveAttribute('data-color', '#c8102e');
    expect(polylines[1]).toHaveAttribute('data-color', '#0057b8');
  });

  it('affiche les arrêts et un lien vers leur page /arrets/:id', () => {
    render(
      <MemoryRouter>
        <TransitMap routes={SAMPLE_ROUTES} shapes={SAMPLE_SHAPES} stops={SAMPLE_STOPS} />
      </MemoryRouter>,
    );

    expect(screen.getByText('Place Mohammed V')).toBeInTheDocument();
    expect(screen.getByText('Abdelmoumen')).toBeInTheDocument();

    const links = screen.getAllByRole('link', { name: 'Voir les prochains passages' });
    expect(links).toHaveLength(2);
    expect(links[0]).toHaveAttribute('href', '/arrets/66');
    expect(links[1]).toHaveAttribute('href', '/arrets/72');
  });

  it('affiche un marqueur utilisateur et recentre la carte quand une position est fournie', () => {
    setViewMock.mockClear();

    render(
      <MemoryRouter>
        <TransitMap
          routes={SAMPLE_ROUTES}
          shapes={SAMPLE_SHAPES}
          stops={SAMPLE_STOPS}
          userPosition={{ lat: 33.58, lon: -7.62 }}
          focusedPosition={{ lat: 33.58, lon: -7.62 }}
        />
      </MemoryRouter>,
    );

    expect(screen.getByText('Votre position actuelle')).toBeInTheDocument();
    expect(setViewMock).toHaveBeenCalledWith([33.58, -7.62], 15, { animate: true });
  });
});
