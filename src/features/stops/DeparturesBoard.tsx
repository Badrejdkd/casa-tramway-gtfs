import type { Departure, TransitRoute } from '../../api';
import { groupDepartures, isAfterMidnight } from './departures';

interface DeparturesBoardProps {
  departures: Departure[];
  routes: TransitRoute[];
}

function formatMinutes(minutesUntil: number): string {
  if (minutesUntil <= 0) return 'Imminent';
  return `Dans ${minutesUntil} min`;
}

function formatHeadway(headwaySeconds: number): string {
  const minutes = Math.round(headwaySeconds / 60);
  return `toutes les ${minutes} min`;
}

/**
 * Affiche les prochains passages théoriques regroupés par ligne et direction.
 */
export function DeparturesBoard({ departures, routes }: DeparturesBoardProps) {
  const groups = groupDepartures(departures, routes);

  return (
    <section aria-label="Prochains passages théoriques" className="stops-board">
      <p className="stops-board-note">Horaires théoriques calculés à partir des fréquences GTFS.</p>

      <div className="stops-groups">
        {groups.map((group) => (
          <article key={group.key} className="stops-group-card">
            <header className="stops-group-header">
              <span
                className="badge"
                style={
                  group.route
                    ? { backgroundColor: group.route.color, color: group.route.textColor }
                    : undefined
                }
              >
                {group.route?.shortName ?? group.routeId}
              </span>
              <h2 className="stops-group-title">Direction {group.headsign}</h2>
            </header>

            <ul className="stops-departure-list">
              {group.departures.map((departure) => {
                const afterMidnight = isAfterMidnight(departure.gtfsTime);
                return (
                  <li
                    key={`${departure.tripId}-${departure.serviceDate}-${departure.gtfsTime}`}
                    className="stops-departure-item"
                  >
                    <div className="stops-departure-time-block">
                      <span className="stops-departure-clock">{departure.clockTime}</span>
                      {afterMidnight && (
                        <span className="stops-midnight-tag">
                          Après minuit (service du {departure.serviceDate})
                        </span>
                      )}
                    </div>

                    <div className="stops-departure-meta">
                      <span className="stops-departure-eta">
                        {formatMinutes(departure.minutesUntil)}
                      </span>
                      <span className="stops-departure-headway">
                        {formatHeadway(departure.headwaySeconds)}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
}
