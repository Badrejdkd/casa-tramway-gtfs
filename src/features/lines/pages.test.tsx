// @vitest-environment jsdom
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ApiResult, FeedInfo, RouteDetail, ServicePattern } from '../../api';
import * as api from '../../api';
import { LinePage } from './LinePage';
import { LinesDashboardPage } from './LinesDashboardPage';

vi.mock('../../api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../api')>();
  return { ...actual, useRoutes: vi.fn(), useRoute: vi.fn(), useFeedInfo: vi.fn() };
});

const H = 3600;

function pattern(serviceId: string, names: string[], startHour: number): ServicePattern {
  return {
    serviceId,
    tripId: `${serviceId}-${names[0]}`,
    stops: names.map((name, i) => ({
      stopId: name.toLowerCase(),
      name,
      sequence: i + 1,
      offsetSeconds: i * 60,
    })),
    frequencies: [
      { startSeconds: startHour * H, endSeconds: (startHour + 1) * H, headwaySeconds: 1200 },
    ],
  };
}

const T1: RouteDetail = {
  id: 'T1',
  shortName: 'T1',
  longName: 'Alpha - Gamma',
  mode: 'tram',
  color: '#ef7c00',
  textColor: '#ffffff',
  directions: [
    {
      directionId: 0,
      headsign: 'Gamma',
      services: [
        pattern('SVC_WEEKDAY', ['Alpha', 'Beta', 'Gamma'], 6),
        pattern('SVC_SATURDAY', ['Alpha', 'Beta', 'Gamma'], 8),
      ],
    },
    {
      directionId: 1,
      headsign: 'Alpha',
      services: [pattern('SVC_WEEKDAY', ['Gamma', 'Beta', 'Alpha'], 7)],
    },
  ],
};

const FEED: FeedInfo = {
  official: false,
  source: 'test',
  timezone: 'Africa/Casablanca',
  regularService: { start: '2026-05-31', end: '2026-06-30' },
  lastExceptionDate: null,
  today: '2026-12-30',
  referenceDate: '2026-06-24',
  simulated: true,
};

const success = <T,>(data: T): ApiResult<T> => ({ status: 'success', data, reload: vi.fn() });

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/lignes" element={<LinesDashboardPage />} />
        <Route path="/lignes/:id" element={<LinePage />} />
      </Routes>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  vi.mocked(api.useRoutes).mockReturnValue(success([T1, { ...T1, id: 'T2', shortName: 'T2' }]));
  vi.mocked(api.useRoute).mockReturnValue(success(T1));
  vi.mocked(api.useFeedInfo).mockReturnValue(success(FEED));
});

const stopNames = () =>
  within(screen.getByRole('list'))
    .getAllByRole('link')
    .map((link) => link.textContent);

describe('LinePage', () => {
  it('liste les arrêts dans l’ordre, avec un lien vers leur fiche', () => {
    renderAt('/lignes/T1');
    expect(stopNames()).toEqual(['Alpha', 'Beta', 'Gamma']);
    expect(screen.getByRole('link', { name: 'Beta' })).toHaveAttribute('href', '/arrets/beta');
  });

  it('affiche la grille du jour de référence, puis celle du jour choisi', () => {
    renderAt('/lignes/T1');
    expect(screen.getByRole('row', { name: '6 h 00 20 40' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Samedi' }));
    expect(screen.getByRole('row', { name: '8 h 00 20 40' })).toBeInTheDocument();
    expect(screen.queryByRole('row', { name: /^6 h/ })).not.toBeInTheDocument();
  });

  it('recalcule la grille pour l’arrêt choisi, sans proposer le terminus d’arrivée', () => {
    renderAt('/lignes/T1');
    const select = screen.getByLabelText('Arrêt de départ');
    expect(within(select).queryByRole('option', { name: 'Gamma' })).not.toBeInTheDocument();
    fireEvent.change(select, { target: { value: 'beta' } });
    expect(screen.getByRole('row', { name: '6 h 01 21 41' })).toBeInTheDocument();
  });

  it('inverse les arrêts quand on change de sens', () => {
    renderAt('/lignes/T1');
    fireEvent.click(screen.getByRole('button', { name: 'Alpha' }));
    expect(stopNames()).toEqual(['Gamma', 'Beta', 'Alpha']);
  });

  it('affiche un message si le sens ne circule pas ce jour-là', () => {
    renderAt('/lignes/T1');
    fireEvent.click(screen.getByRole('button', { name: 'Alpha' }));
    fireEvent.click(screen.getByRole('button', { name: 'Samedi' }));
    expect(screen.getByText(/Aucun service pour ce sens/)).toBeInTheDocument();
  });

  it('distingue une ligne inconnue d’une panne', () => {
    const reload = vi.fn();
    vi.mocked(api.useRoute).mockReturnValue({
      status: 'error',
      error: new api.ApiError('Ligne inconnue', 404),
      reload,
    });
    const { unmount } = renderAt('/lignes/X');
    expect(screen.getByRole('alert')).toHaveTextContent('Ligne introuvable');
    expect(screen.queryByRole('button', { name: 'Réessayer' })).not.toBeInTheDocument();
    unmount();

    vi.mocked(api.useRoute).mockReturnValue({ status: 'error', error: new Error('Panne'), reload });
    renderAt('/lignes/T1');
    fireEvent.click(screen.getByRole('button', { name: 'Réessayer' }));
    expect(reload).toHaveBeenCalledOnce();
  });
});

describe('LinesDashboardPage', () => {
  it('affiche les chiffres clés et les données des 3 graphiques', () => {
    renderAt('/lignes');
    expect(api.useRoute).toHaveBeenLastCalledWith('T1');
    const stats = screen.getByLabelText('Chiffres clés vers Gamma');
    expect(stats).toHaveTextContent('Départs du terminus3');
    expect(stats).toHaveTextContent('Premier départ06:00');
    // Les tableaux sont dans des <details> fermés, donc masqués.
    const rows = (name: string) =>
      within(screen.getByRole('region', { name }))
        .getAllByRole('row', { hidden: true })
        .slice(1)
        .map((row) => [...row.children].map((cell) => cell.textContent));
    expect(rows('Départs du terminus par heure')).toEqual([
      ['6 h', '3', '0'],
      ['7 h', '0', '3'],
    ]);
    expect(rows('Amplitude du service par type de jour')).toEqual([
      ['Lundi à vendredi, vers Gamma', '06:00', '06:42', '42 min'],
      ['Lundi à vendredi, vers Alpha', '07:00', '07:42', '42 min'],
      ['Samedi, vers Gamma', '08:00', '08:42', '42 min'],
      ['Samedi, vers Alpha', '—', '—', '—'],
    ]);
    expect(rows('Temps de parcours vers Gamma')).toEqual([
      ['Alpha', '0 min'],
      ['Beta', '1 min'],
      ['Gamma', '2 min'],
    ]);
  });

  it('charge la ligne choisie', () => {
    renderAt('/lignes?ligne=T1');
    fireEvent.click(screen.getByRole('button', { name: 'T2' }));
    expect(api.useRoute).toHaveBeenLastCalledWith('T2');
  });

  it('affiche les états de chargement et vide', () => {
    vi.mocked(api.useRoutes).mockReturnValue({ status: 'loading', reload: vi.fn() });
    const { unmount } = renderAt('/lignes');
    expect(screen.getByRole('status')).toHaveTextContent('Chargement des lignes…');
    unmount();
    vi.mocked(api.useRoutes).mockReturnValue({ status: 'empty', data: [], reload: vi.fn() });
    renderAt('/lignes');
    expect(screen.getByText('Aucune ligne disponible.')).toBeInTheDocument();
  });
});
