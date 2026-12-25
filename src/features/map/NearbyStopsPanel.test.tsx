// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import type { Stop, TransitRoute } from '../../api';
import type { NearbyStop } from './mapUtils';
import { NearbyStopsPanel } from './NearbyStopsPanel';

const SAMPLE_ROUTES: TransitRoute[] = [
  {
    id: 'T1',
    shortName: 'T1',
    longName: 'Sidi Moumen - Lissasfa',
    mode: 'tram',
    color: '#c8102e',
    textColor: '#ffffff',
  },
];

const SAMPLE_STOP: Stop = {
  id: '66',
  name: 'Place Mohammed V',
  lat: 33.5906,
  lon: -7.6186,
  wheelchairAccessible: true,
  routeIds: ['T1'],
  arrivalOnly: false,
};

const SAMPLE_NEARBY: NearbyStop[] = [{ stop: SAMPLE_STOP, distanceMeters: 280 }];

describe('NearbyStopsPanel', () => {
  it('déclenche onLocate au clic sur le bouton "Me localiser"', () => {
    const onLocate = vi.fn();

    render(
      <MemoryRouter>
        <NearbyStopsPanel
          nearbyStops={[]}
          routes={SAMPLE_ROUTES}
          status="idle"
          errorMessage={null}
          onLocate={onLocate}
          onClear={vi.fn()}
          onSelectStop={vi.fn()}
        />
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Me localiser' }));
    expect(onLocate).toHaveBeenCalledTimes(1);
  });

  it('affiche le message d’erreur quand la géolocalisation échoue', () => {
    render(
      <MemoryRouter>
        <NearbyStopsPanel
          nearbyStops={[]}
          routes={SAMPLE_ROUTES}
          status="error"
          errorMessage="Autorisation de géolocalisation refusée."
          onLocate={vi.fn()}
          onClear={vi.fn()}
          onSelectStop={vi.fn()}
        />
      </MemoryRouter>,
    );

    expect(screen.getByRole('alert')).toHaveTextContent('Autorisation de géolocalisation refusée.');
  });

  it('affiche les arrêts proches, permet de centrer la carte et d’ouvrir la fiche arrêt', () => {
    const onSelectStop = vi.fn();
    const onClear = vi.fn();

    render(
      <MemoryRouter>
        <NearbyStopsPanel
          nearbyStops={SAMPLE_NEARBY}
          routes={SAMPLE_ROUTES}
          status="success"
          errorMessage={null}
          onLocate={vi.fn()}
          onClear={onClear}
          onSelectStop={onSelectStop}
        />
      </MemoryRouter>,
    );

    expect(screen.getByText('Place Mohammed V')).toBeInTheDocument();
    expect(screen.getByText('280 m')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Horaires' })).toHaveAttribute('href', '/arrets/66');

    fireEvent.click(screen.getByRole('button', { name: 'Centrer la carte sur Place Mohammed V' }));
    expect(onSelectStop).toHaveBeenCalledWith(SAMPLE_STOP);

    fireEvent.click(screen.getByRole('button', { name: 'Effacer' }));
    expect(onClear).toHaveBeenCalledTimes(1);
  });
});
