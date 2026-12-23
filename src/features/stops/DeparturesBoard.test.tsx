// @vitest-environment jsdom
import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { Departure, TransitRoute } from '../../api';
import { DeparturesBoard } from './DeparturesBoard';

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

const departures: Departure[] = [
  {
    routeId: 'T2',
    directionId: 0,
    headsign: 'Ain Diab',
    tripId: 'T2_0_WEEKDAY',
    serviceDate: '2026-06-16',
    gtfsTime: '24:06:00',
    clockTime: '00:06',
    minutesUntil: 1,
    headwaySeconds: 600,
  },
  {
    routeId: 'T1',
    directionId: 1,
    headsign: 'Sidi Moumen',
    tripId: 'T1_1_WEEKDAY',
    serviceDate: '2026-06-16',
    gtfsTime: '23:55:00',
    clockTime: '23:55',
    minutesUntil: 0,
    headwaySeconds: 480,
  },
  {
    routeId: 'T1',
    directionId: 1,
    headsign: 'Sidi Moumen',
    tripId: 'T1_1_WEEKDAY',
    serviceDate: '2026-06-16',
    gtfsTime: '24:03:00',
    clockTime: '00:03',
    minutesUntil: 8,
    headwaySeconds: 480,
  },
];

describe('DeparturesBoard', () => {
  it('regroupe les passages par ligne et direction et signale les horaires théoriques', () => {
    render(<DeparturesBoard departures={departures} routes={routes} />);

    expect(screen.getByText(/Horaires théoriques/i)).toBeInTheDocument();

    const articles = screen.getAllByRole('article');
    expect(articles).toHaveLength(2);

    expect(within(articles[0]).getByText('T2')).toBeInTheDocument();
    expect(within(articles[0]).getByText('Direction Ain Diab')).toBeInTheDocument();
    expect(within(articles[0]).getByText('Dans 1 min')).toBeInTheDocument();
    expect(within(articles[0]).getByText('toutes les 10 min')).toBeInTheDocument();

    expect(within(articles[1]).getByText('T1')).toBeInTheDocument();
    expect(within(articles[1]).getByText('Direction Sidi Moumen')).toBeInTheDocument();
    expect(within(articles[1]).getByText('Imminent')).toBeInTheDocument();
    expect(within(articles[1]).getByText('Dans 8 min')).toBeInTheDocument();
  });

  it('repère les passages après minuit rattachés au service de la veille', () => {
    render(<DeparturesBoard departures={departures} routes={routes} />);

    const midnightTags = screen.getAllByText(/Après minuit \(service du 2026-06-16\)/i);
    expect(midnightTags).toHaveLength(2);
    expect(screen.getByText('00:06')).toBeInTheDocument();
    expect(screen.getByText('00:03')).toBeInTheDocument();
  });
});
