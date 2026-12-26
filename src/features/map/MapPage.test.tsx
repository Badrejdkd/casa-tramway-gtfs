// @vitest-environment jsdom
import type { ReactNode } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import type { ApiResult, RouteShape, Stop, TransitRoute } from '../../api';
import * as api from '../../api';
import { MapPage } from './MapPage';

vi.mock('../../api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../api')>();
  return {
    ...actual,
    useRoutes: vi.fn(),
    useShapes: vi.fn(),
    useStops: vi.fn(),
  };
});

vi.mock('react-leaflet', () => ({
  MapContainer: ({ children }: { children: ReactNode }) => (
    <div data-testid="leaflet-map">{children}</div>
  ),
  TileLayer: () => <div data-testid="leaflet-tiles" />,
  Polyline: ({ pathOptions }: { pathOptions?: { color?: string } }) => (
    <div data-testid="leaflet-polyline" data-color={pathOptions?.color ?? ''} />
  ),
  CircleMarker: ({ children }: { children?: ReactNode }) => (
    <div data-testid="leaflet-marker">{children}</div>
  ),
  Popup: ({ children }: { children: ReactNode }) => <div>{children}</div>,
  useMap: () => ({ setView: vi.fn() }),
}));

const ROUTES: TransitRoute[] = [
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

const SHAPES: RouteShape[] = [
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

const STOPS: Stop[] = [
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
    id: '90',
    name: 'Aïn Diab',
    lat: 33.5975,
    lon: -7.6742,
    wheelchairAccessible: true,
    routeIds: ['T2'],
    arrivalOnly: false,
  },
];

function mockSuccess<T>(data: T): ApiResult<T> {
  return { status: 'success', data, reload: vi.fn() };
}

function mockLoading<T>(): ApiResult<T> {
  return { status: 'loading', reload: vi.fn() };
}

describe('MapPage', () => {
  it('affiche l’état de chargement pendant la récupération des données', () => {
    vi.mocked(api.useRoutes).mockReturnValue(mockLoading());
    vi.mocked(api.useShapes).mockReturnValue(mockLoading());
    vi.mocked(api.useStops).mockReturnValue(mockLoading());

    render(
      <MemoryRouter>
        <MapPage />
      </MemoryRouter>,
    );

    expect(screen.getByRole('status')).toHaveTextContent('Chargement de la carte du réseau…');
  });

  it('filtre les tracés et les arrêts sur la carte selon la ligne choisie', () => {
    vi.mocked(api.useRoutes).mockReturnValue(mockSuccess(ROUTES));
    vi.mocked(api.useShapes).mockReturnValue(mockSuccess(SHAPES));
    vi.mocked(api.useStops).mockReturnValue(mockSuccess(STOPS));

    render(
      <MemoryRouter>
        <MapPage />
      </MemoryRouter>,
    );

    expect(screen.getAllByTestId('leaflet-polyline')).toHaveLength(2);
    expect(screen.getByText('Place Mohammed V')).toBeInTheDocument();
    expect(screen.getByText('Aïn Diab')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Filtrer la ligne T1/i }));

    expect(screen.getAllByTestId('leaflet-polyline')).toHaveLength(1);
    expect(screen.getByText('Place Mohammed V')).toBeInTheDocument();
    expect(screen.queryByText('Aïn Diab')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Toutes les lignes' }));
    expect(screen.getAllByTestId('leaflet-polyline')).toHaveLength(2);
    expect(screen.getByText('Aïn Diab')).toBeInTheDocument();
  });

  it('affiche un message d’erreur et permet de réessayer si l’API échoue', () => {
    const reloadStops = vi.fn();

    vi.mocked(api.useRoutes).mockReturnValue(mockSuccess(ROUTES));
    vi.mocked(api.useShapes).mockReturnValue(mockSuccess(SHAPES));
    vi.mocked(api.useStops).mockReturnValue({
      status: 'error',
      error: new api.ApiError('Serveur indisponible', 500),
      reload: reloadStops,
    });

    render(
      <MemoryRouter>
        <MapPage />
      </MemoryRouter>,
    );

    expect(screen.getByRole('alert')).toHaveTextContent('Serveur indisponible');
    fireEvent.click(screen.getByRole('button', { name: 'Réessayer' }));
    expect(reloadStops).toHaveBeenCalledTimes(1);
  });

  it('affiche un message clair quand aucune donnée n’est disponible', () => {
    vi.mocked(api.useRoutes).mockReturnValue({ status: 'empty', data: [], reload: vi.fn() });
    vi.mocked(api.useShapes).mockReturnValue({ status: 'empty', data: [], reload: vi.fn() });
    vi.mocked(api.useStops).mockReturnValue({ status: 'empty', data: [], reload: vi.fn() });

    render(
      <MemoryRouter>
        <MapPage />
      </MemoryRouter>,
    );

    expect(
      screen.getByText('Aucune donnée cartographique disponible dans le flux actuel.'),
    ).toBeInTheDocument();
  });
});
