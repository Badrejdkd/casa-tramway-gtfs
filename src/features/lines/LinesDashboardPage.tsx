import { useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { useRoute, useRoutes, type DirectionId, type RouteDetail } from '../../api';
import { FrequencyChart, SpanChart, TravelTimeChart } from './charts';
import { ChoiceGroup } from './ChoiceGroup';
import {
  findPattern,
  formatDuration,
  formatServiceTime,
  hasUniformTravelTimes,
  hourlyFrequencies,
  serviceLabel,
  serviceSpan,
  travelSeconds,
} from './lineStats';
import { ErrorState, LoadingState } from './LineState';
import { useServiceChoice } from './useServiceChoice';
import './lines.css';

/** Page /lignes : tableau de bord d'une ligne, choisie par le paramètre ?ligne=. */
export function LinesDashboardPage() {
  const routes = useRoutes();
  const [searchParams, setSearchParams] = useSearchParams();
  const requested = searchParams.get('ligne');

  return (
    <div className="lines-page">
      <header>
        <h1 className="lines-title">Lignes et tableau de bord</h1>
        <p className="lines-intro">
          Offre théorique de chaque ligne, calculée à partir des fréquences du flux GTFS.
        </p>
      </header>
      {routes.status === 'loading' && <LoadingState>Chargement des lignes…</LoadingState>}
      {routes.status === 'error' && <ErrorState error={routes.error} onRetry={routes.reload} />}
      {routes.status === 'empty' && <p className="lines-state">Aucune ligne disponible.</p>}
      {routes.status === 'success' && (
        <>
          <ChoiceGroup
            label="Ligne"
            options={routes.data.map((r) => ({ value: r.id, label: r.shortName }))}
            value={requested ?? routes.data[0].id}
            onChange={(ligne) => setSearchParams({ ligne })}
          />
          <DashboardLoader routeId={requested ?? routes.data[0].id} />
        </>
      )}
    </div>
  );
}

function DashboardLoader({ routeId }: { routeId: string }) {
  const route = useRoute(routeId);
  if (route.status === 'loading') return <LoadingState>Chargement de la ligne…</LoadingState>;
  if (route.status === 'error') return <ErrorState error={route.error} onRetry={route.reload} />;
  return <Dashboard key={route.data.id} route={route.data} />;
}

function Dashboard({ route }: { route: RouteDetail }) {
  const { directions } = route;
  const { serviceIds, serviceId, setServiceId } = useServiceChoice(directions);
  const [directionId, setDirectionId] = useState<DirectionId | null>(null);

  const headsigns = directions.map((d) => d.headsign);
  const directionIndex = Math.max(
    0,
    directions.findIndex((d) => d.directionId === directionId),
  );
  const direction = directions[directionIndex];
  const pattern = findPattern(direction, serviceId);
  const span = serviceSpan(pattern);

  return (
    <>
      <header className="lines-header">
        <span className="badge" style={{ backgroundColor: route.color, color: route.textColor }}>
          {route.shortName}
        </span>
        <h2 className="lines-subtitle">{route.longName}</h2>
        <Link to={`/lignes/${encodeURIComponent(route.id)}`} className="lines-link">
          Arrêts et grille horaire
        </Link>
      </header>

      <div className="lines-filters">
        <ChoiceGroup
          label="Jour de service"
          options={serviceIds.map((value) => ({ value, label: serviceLabel(value) }))}
          value={serviceId}
          onChange={setServiceId}
        />
        <ChoiceGroup
          label="Sens"
          options={directions.map((d) => ({ value: d.directionId, label: d.headsign }))}
          value={direction?.directionId ?? null}
          onChange={setDirectionId}
        />
      </div>

      {!pattern || !span ? (
        <p className="lines-state">Aucun service pour ce sens et ce type de jour.</p>
      ) : (
        <>
          <dl className="lines-stats" aria-label={`Chiffres clés vers ${direction.headsign}`}>
            <Stat label="Départs du terminus" value={String(span.departureCount)} />
            <Stat label="Premier départ" value={formatServiceTime(span.firstDeparture)} />
            <Stat label="Dernier départ" value={formatServiceTime(span.lastDeparture)} />
            <Stat label="Temps de parcours" value={formatDuration(travelSeconds(pattern.stops))} />
          </dl>
          <FrequencyChart
            data={hourlyFrequencies(directions.map((d) => findPattern(d, serviceId)))}
            headsigns={headsigns}
          />
          <div className="lines-columns">
            <SpanChart
              data={serviceIds.map((id) => ({
                label: serviceLabel(id),
                spans: directions.map((d) => serviceSpan(findPattern(d, id))),
              }))}
              headsigns={headsigns}
            />
            <TravelTimeChart
              stops={pattern.stops}
              headsign={direction.headsign}
              colorIndex={directionIndex}
              note={
                hasUniformTravelTimes(pattern.stops)
                  ? 'Temps approximatifs : le flux indique le même écart entre tous les arrêts.'
                  : undefined
              }
            />
          </div>
        </>
      )}
    </>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="stat-card">
      <dt className="stat-label">{label}</dt>
      <dd className="stat-value">{value}</dd>
    </div>
  );
}
