// @vitest-environment jsdom
import { act, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import type { Stop, TransitRoute } from '../../api';
import { StopSearchForm } from './StopSearchForm';

const routes: TransitRoute[] = [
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

const stops: Stop[] = [
  {
    id: '66',
    name: 'Sidi Moumen',
    lat: 33.59,
    lon: -7.51,
    wheelchairAccessible: true,
    routeIds: ['T1'],
    arrivalOnly: false,
  },
  {
    id: '111',
    name: 'Omar El Khayam Terminus',
    lat: 33.55,
    lon: -7.65,
    wheelchairAccessible: true,
    routeIds: ['T2'],
    arrivalOnly: true,
  },
  {
    id: '112',
    name: 'Omar El Khayam Terminus',
    lat: 33.55,
    lon: -7.65,
    wheelchairAccessible: true,
    routeIds: ['T2'],
    arrivalOnly: false,
  },
  {
    id: '61',
    name: 'Nations Unies',
    lat: 33.59,
    lon: -7.62,
    wheelchairAccessible: true,
    routeIds: ['T1', 'T2'],
    arrivalOnly: false,
  },
];

function renderSearch() {
  return render(
    <MemoryRouter initialEntries={['/arrets']}>
      <Routes>
        <Route path="/arrets" element={<StopSearchForm stops={stops} routes={routes} />} />
        <Route path="/arrets/:id" element={<p>Page détail ouverte</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('StopSearchForm', () => {
  it('filtre avec debounce, ignore les accents/casse et navigue au clavier', () => {
    vi.useFakeTimers();
    renderSearch();

    const input = screen.getByRole('combobox', { name: 'Rechercher un arrêt' });
    fireEvent.change(input, { target: { value: '  nations  ' } });

    // Avant la fin du debounce, la liste filtrée n'est pas encore affichée.
    expect(screen.queryByRole('option', { name: /Nations Unies/i })).not.toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(250);
    });

    const option = screen.getByRole('option', { name: /Nations Unies/i });
    expect(option).toBeInTheDocument();
    expect(option).toHaveTextContent('T1');
    expect(option).toHaveTextContent('T2');

    fireEvent.keyDown(input, { key: 'ArrowDown' });
    expect(option).toHaveAttribute('aria-selected', 'true');

    fireEvent.keyDown(input, { key: 'Enter' });
    expect(screen.getByText('Page détail ouverte')).toBeInTheDocument();
  });

  it('distingue les noms en double et les terminus d’arrivée uniquement', () => {
    vi.useFakeTimers();
    renderSearch();

    const input = screen.getByRole('combobox', { name: 'Rechercher un arrêt' });
    fireEvent.change(input, { target: { value: 'Omar El Khayam' } });

    act(() => {
      vi.advanceTimersByTime(250);
    });

    const options = screen.getAllByRole('option');
    expect(options).toHaveLength(2);
    expect(options[0]).toHaveTextContent('Terminus — arrivée uniquement');
    expect(options[0]).toHaveTextContent('Arrêt #111');
    expect(options[1]).toHaveTextContent('Arrêt #112');
  });

  it('affiche un message clair quand aucun arrêt ne correspond', () => {
    vi.useFakeTimers();
    renderSearch();

    const input = screen.getByRole('combobox', { name: 'Rechercher un arrêt' });
    fireEvent.change(input, { target: { value: 'Inexistant' } });

    act(() => {
      vi.advanceTimersByTime(250);
    });

    expect(screen.getByText(/Aucun arrêt trouvé/i)).toBeInTheDocument();
  });
});
