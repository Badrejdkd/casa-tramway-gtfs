// @vitest-environment jsdom
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { StopDetailPage } from './StopDetailPage';
import { FAVORITES_STORAGE_KEY } from './useFavorites';

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });

const routes = [
  {
    id: 'T1',
    shortName: 'T1',
    longName: 'Sidi Moumen - Lissasfa',
    mode: 'tram',
    color: '#c8102e',
    textColor: '#ffffff',
  },
];

const simulatedFeed = {
  official: false,
  source: 'test',
  timezone: 'Africa/Casablanca',
  regularService: { start: '2026-05-31', end: '2026-06-30' },
  lastExceptionDate: '2026-12-27',
  today: '2027-01-20',
  referenceDate: '2026-06-24',
  simulated: true,
};

function renderDetail(path = '/arrets/66') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/arrets/:id" element={<StopDetailPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('StopDetailPage', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('affiche les passages, la date de référence simulée et permet de gérer le favori', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn((url: string) => {
        if (url === '/api/routes') return Promise.resolve(json(routes));
        if (url === '/api/feed') return Promise.resolve(json(simulatedFeed));
        return Promise.resolve(
          json({
            stop: {
              id: '66',
              name: 'Sidi Moumen',
              lat: 33.59,
              lon: -7.51,
              wheelchairAccessible: true,
              routeIds: ['T1'],
              arrivalOnly: false,
            },
            date: '2026-06-24',
            time: '12:00',
            departures: [
              {
                routeId: 'T1',
                directionId: 0,
                headsign: 'Lissasfa',
                tripId: 'T1_0_WEEKDAY',
                serviceDate: '2026-06-24',
                gtfsTime: '12:05:00',
                clockTime: '12:05',
                minutesUntil: 5,
                headwaySeconds: 600,
              },
            ],
          }),
        );
      }),
    );

    renderDetail('/arrets/66');

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Sidi Moumen' })).toBeInTheDocument();
    });

    expect(screen.getByText(/Calendrier régulier expiré/i)).toBeInTheDocument();
    expect(screen.getByText(/Direction Lissasfa/i)).toBeInTheDocument();
    expect(screen.getByText('12:05')).toBeInTheDocument();

    const favButton = screen.getByRole('button', { name: /Ajouter aux favoris/i });
    expect(favButton).toHaveAttribute('aria-pressed', 'false');

    fireEvent.click(favButton);
    expect(favButton).toHaveAttribute('aria-pressed', 'true');
    expect(JSON.parse(window.localStorage.getItem(FAVORITES_STORAGE_KEY) ?? '[]')).toEqual(['66']);
  });

  it('explique qu’un terminus d’arrivée n’a aucun départ', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn((url: string) => {
        if (url === '/api/routes') return Promise.resolve(json(routes));
        if (url === '/api/feed') return Promise.resolve(json(simulatedFeed));
        return Promise.resolve(
          json({
            stop: {
              id: '111',
              name: 'Omar El Khayam Terminus',
              lat: 33.55,
              lon: -7.65,
              wheelchairAccessible: true,
              routeIds: ['T2'],
              arrivalOnly: true,
            },
            date: '2026-06-24',
            time: '12:00',
            departures: [],
          }),
        );
      }),
    );

    renderDetail('/arrets/111');

    await waitFor(() => {
      expect(screen.getByText(/Terminus d’arrivée uniquement/i)).toBeInTheDocument();
    });
  });

  it('affiche un message clair pour un arrêt inconnu (404)', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn((url: string) => {
        if (url === '/api/routes') return Promise.resolve(json(routes));
        if (url === '/api/feed') return Promise.resolve(json(simulatedFeed));
        return Promise.resolve(
          json({ error: { code: 'NOT_FOUND', message: 'Arrêt inconnu : 99999' } }, 404),
        );
      }),
    );

    renderDetail('/arrets/99999');

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/Arrêt introuvable/i);
    });
  });
});
