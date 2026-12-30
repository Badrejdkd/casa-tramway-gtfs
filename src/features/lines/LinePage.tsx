import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { useRoute, type DirectionId, type RouteDetail } from '../../api';
import { ChoiceGroup } from './ChoiceGroup';
import {
  buildTimetable,
  findPattern,
  formatDuration,
  hasUniformTravelTimes,
  serviceLabel,
} from './lineStats';
import { ErrorState, LoadingState } from './LineState';
import { Timetable } from './Timetable';
import { useServiceChoice } from './useServiceChoice';
import './lines.css';

/** Page /lignes/:id : arrêts ordonnés et grille horaire par jour de service. */
export function LinePage() {
  const { id = '' } = useParams<{ id: string }>();
  const route = useRoute(id);

  return (
    <div className="lines-page">
      <Link to="/lignes" className="lines-link">
        ← Toutes les lignes
      </Link>
      {route.status === 'loading' && <LoadingState>Chargement de la ligne…</LoadingState>}
      {route.status === 'error' && <ErrorState error={route.error} onRetry={route.reload} />}
      {/* key : changer de ligne remet à zéro le sens et l'arrêt choisis. */}
      {route.status === 'success' && <LineDetail key={route.data.id} route={route.data} />}
    </div>
  );
}

function LineDetail({ route }: { route: RouteDetail }) {
  const { serviceIds, serviceId, setServiceId } = useServiceChoice(route.directions);
  const [directionId, setDirectionId] = useState<DirectionId | null>(null);
  const [chosenStopId, setChosenStopId] = useState<string | null>(null);

  const direction =
    route.directions.find((d) => d.directionId === directionId) ?? route.directions[0];
  const pattern = findPattern(direction, serviceId);
  const boardingStops = pattern?.stops.slice(0, -1) ?? [];
  // Un arrêt choisi dans un sens peut ne pas exister dans l'autre : retour au premier.
  const stop = boardingStops.find((s) => s.stopId === chosenStopId) ?? boardingStops[0];

  return (
    <>
      <header className="lines-header">
        <span className="badge" style={{ backgroundColor: route.color, color: route.textColor }}>
          {route.shortName}
        </span>
        <h1 className="lines-title">{route.longName}</h1>
        <Link to={`/lignes?ligne=${encodeURIComponent(route.id)}`} className="lines-link">
          Voir le tableau de bord
        </Link>
      </header>

      <div className="lines-filters">
        <ChoiceGroup
          label="Sens"
          options={route.directions.map((d) => ({ value: d.directionId, label: d.headsign }))}
          value={direction?.directionId ?? null}
          onChange={setDirectionId}
        />
        <ChoiceGroup
          label="Jour de service"
          options={serviceIds.map((value) => ({ value, label: serviceLabel(value) }))}
          value={serviceId}
          onChange={setServiceId}
        />
      </div>

      {!pattern || !stop ? (
        <p className="lines-state">Aucun service pour ce sens et ce type de jour.</p>
      ) : (
        <div className="lines-columns">
          <section className="lines-panel" aria-labelledby="line-stops-title">
            <h2 id="line-stops-title" className="lines-subtitle">
              {pattern.stops.length} arrêts
            </h2>
            {hasUniformTravelTimes(pattern.stops) && (
              <p className="lines-note">
                Temps approximatifs : le flux indique le même écart entre tous les arrêts.
              </p>
            )}
            <ol className="lines-stops">
              {pattern.stops.map((s) => (
                <li key={s.sequence}>
                  <Link to={`/arrets/${encodeURIComponent(s.stopId)}`} className="lines-link">
                    {s.name}
                  </Link>
                  <span>{formatDuration(s.offsetSeconds)}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="lines-panel" aria-labelledby="line-timetable-title">
            <h2 id="line-timetable-title" className="lines-subtitle">
              Grille horaire
            </h2>
            <label className="lines-field">
              Arrêt de départ
              <select value={stop.stopId} onChange={(e) => setChosenStopId(e.target.value)}>
                {boardingStops.map((s) => (
                  <option key={s.sequence} value={s.stopId}>
                    {s.name}
                  </option>
                ))}
              </select>
            </label>
            <Timetable
              caption={`Départs de ${stop.name} vers ${direction.headsign}, ${serviceLabel(pattern.serviceId).toLowerCase()}`}
              rows={buildTimetable(pattern, stop.stopId)}
            />
          </section>
        </div>
      )}
    </>
  );
}
