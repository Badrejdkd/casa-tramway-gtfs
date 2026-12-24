import type { TransitRoute } from '../../api';

export interface LineFilterProps {
  routes: readonly TransitRoute[];
  selectedRouteIds: readonly string[];
  onToggleRoute: (routeId: string) => void;
  onReset: () => void;
}

/**
 * Barre de filtres par ligne avec les couleurs issues du flux GTFS.
 * Composant découplé des données : il reçoit les lignes et les callbacks en props.
 */
export function LineFilter({ routes, selectedRouteIds, onToggleRoute, onReset }: LineFilterProps) {
  const allSelected = selectedRouteIds.length === 0;

  return (
    <div className="map-filter-bar" role="group" aria-label="Filtrer la carte par ligne">
      <button
        type="button"
        className={allSelected ? 'map-filter-btn map-filter-btn-active' : 'map-filter-btn'}
        aria-pressed={allSelected}
        onClick={onReset}
      >
        Toutes les lignes
      </button>

      {routes.map((route) => {
        const isSelected = selectedRouteIds.includes(route.id);

        return (
          <button
            key={route.id}
            type="button"
            className={isSelected ? 'map-filter-btn map-filter-btn-active' : 'map-filter-btn'}
            aria-pressed={isSelected}
            aria-label={`Filtrer la ligne ${route.shortName} (${route.longName})`}
            style={
              isSelected
                ? {
                    backgroundColor: route.color,
                    borderColor: route.color,
                    color: route.textColor,
                  }
                : { borderColor: route.color }
            }
            onClick={() => onToggleRoute(route.id)}
          >
            <span
              className="map-filter-dot"
              aria-hidden="true"
              style={{ backgroundColor: isSelected ? route.textColor : route.color }}
            />
            <span>{route.shortName}</span>
          </button>
        );
      })}
    </div>
  );
}
