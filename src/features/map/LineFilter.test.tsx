// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { TransitRoute } from '../../api';
import { LineFilter } from './LineFilter';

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
  {
    id: 'BW1',
    shortName: 'BW1',
    longName: 'Salmia - Lissasfa',
    mode: 'busway',
    color: '#00843d',
    textColor: '#ffffff',
  },
];

describe('LineFilter', () => {
  it('affiche le bouton "Toutes les lignes" actif quand aucun filtre n’est appliqué', () => {
    render(
      <LineFilter
        routes={SAMPLE_ROUTES}
        selectedRouteIds={[]}
        onToggleRoute={vi.fn()}
        onReset={vi.fn()}
      />,
    );

    const allButton = screen.getByRole('button', { name: 'Toutes les lignes' });
    expect(allButton).toHaveAttribute('aria-pressed', 'true');

    const t1Button = screen.getByRole('button', { name: /Filtrer la ligne T1/i });
    expect(t1Button).toHaveAttribute('aria-pressed', 'false');
  });

  it('appelle onToggleRoute avec l’identifiant de la ligne cliquée', () => {
    const onToggleRoute = vi.fn();

    render(
      <LineFilter
        routes={SAMPLE_ROUTES}
        selectedRouteIds={[]}
        onToggleRoute={onToggleRoute}
        onReset={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: /Filtrer la ligne T2/i }));
    expect(onToggleRoute).toHaveBeenCalledTimes(1);
    expect(onToggleRoute).toHaveBeenCalledWith('T2');
  });

  it('applique la couleur de la ligne active et permet de réinitialiser le filtre', () => {
    const onReset = vi.fn();

    render(
      <LineFilter
        routes={SAMPLE_ROUTES}
        selectedRouteIds={['T1']}
        onToggleRoute={vi.fn()}
        onReset={onReset}
      />,
    );

    const t1Button = screen.getByRole('button', { name: /Filtrer la ligne T1/i });
    expect(t1Button).toHaveAttribute('aria-pressed', 'true');
    expect(t1Button).toHaveStyle({ backgroundColor: '#c8102e', color: '#ffffff' });

    const allButton = screen.getByRole('button', { name: 'Toutes les lignes' });
    expect(allButton).toHaveAttribute('aria-pressed', 'false');

    fireEvent.click(allButton);
    expect(onReset).toHaveBeenCalledTimes(1);
  });
});
