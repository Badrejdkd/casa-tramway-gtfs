// @vitest-environment jsdom
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { StopsSearchPage } from './StopsSearchPage';
import { FAVORITES_STORAGE_KEY } from './useFavorites';

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });

const sampleStops = [
  {
    id: '66',
    name: 'Sidi Moumen',
    lat: 33.59,
    lon: -7.51,
    wheelchairAccessible: true,
    routeIds: ['T1'],
    arrivalOnly: false,
  },
];

const sampleRoutes = [
  {
    id: 'T1',
    shortName: 'T1',
    longName: 'Sidi Moumen - Lissasfa',
    mode: 'tram',
    color: '#c8102e',
    textColor: '#ffffff',
  },
];

function renderPage() {
  return render(
    <MemoryRouter>
      <StopsSearchPage />
    </MemoryRouter>,
  );
}

describe('StopsSearchPage', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('affiche l’état de chargement puis les favoris sauvegardés et permet d’en retirer un', async () => {
    window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(['66']));
    vi.stubGlobal(
      'fetch',
      vi.fn((url: string) =>
        Promise.resolve(url === '/api/stops' ? json(sampleStops) : json(sampleRoutes)),
      ),
    );

    renderPage();

    expect(screen.getByRole('status')).toHaveTextContent('Chargement des arrêts');

    await waitFor(() => {
      expect(screen.getByRole('link', { name: /Sidi Moumen/i })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: 'Retirer Sidi Moumen des favoris' }));

    expect(screen.queryByRole('link', { name: /Sidi Moumen/i })).not.toBeInTheDocument();
    expect(screen.getByText(/Enregistrez vos arrêts favoris/i)).toBeInTheDocument();
  });

  it('affiche une erreur puis réessaie quand on clique sur Réessayer', async () => {
    let shouldFail = true;
    vi.stubGlobal(
      'fetch',
      vi.fn((url: string) => {
        if (url === '/api/stops' && shouldFail) {
          return Promise.resolve(json({ error: { code: 'INTERNAL', message: 'Panne API' } }, 500));
        }
        return Promise.resolve(url === '/api/stops' ? json(sampleStops) : json(sampleRoutes));
      }),
    );

    renderPage();

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Panne API');
    });

    shouldFail = false;
    fireEvent.click(screen.getByRole('button', { name: 'Réessayer' }));

    await waitFor(() => {
      expect(screen.getByRole('combobox', { name: 'Rechercher un arrêt' })).toBeInTheDocument();
    });
  });
});
