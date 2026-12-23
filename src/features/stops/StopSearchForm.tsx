import { useId, useMemo, useState, type FormEvent, type KeyboardEvent } from 'react';
import { useNavigate } from 'react-router';
import type { Stop, TransitRoute } from '../../api';
import { useDebounce } from './useDebounce';

const DEBOUNCE_MS = 250;
const MAX_SUGGESTIONS = 8;

interface StopSearchFormProps {
  stops: Stop[];
  routes: TransitRoute[];
}

function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

/**
 * Formulaire contrôlé de recherche d'arrêt avec autocomplétion debouncée
 * et navigation au clavier (flèches, Entrée, Échap).
 */
export function StopSearchForm({ stops, routes }: StopSearchFormProps) {
  const navigate = useNavigate();
  const inputId = useId();
  const listboxId = useId();

  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const debouncedQuery = useDebounce(query, DEBOUNCE_MS);
  const normalizedQuery = normalizeText(debouncedQuery);

  const routesById = useMemo(() => new Map(routes.map((route) => [route.id, route])), [routes]);

  // 4 noms d'arrêts sont en double dans le flux : on affiche l'ID pour les distinguer.
  const duplicateNames = useMemo(() => {
    const counts = new Map<string, number>();
    for (const stop of stops) {
      const key = normalizeText(stop.name);
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    return new Set([...counts.entries()].filter(([, count]) => count > 1).map(([key]) => key));
  }, [stops]);

  const suggestions = useMemo(() => {
    if (!normalizedQuery) return [];
    return stops
      .filter((stop) => normalizeText(stop.name).includes(normalizedQuery))
      .slice(0, MAX_SUGGESTIONS);
  }, [stops, normalizedQuery]);

  const showDropdown = isOpen && normalizedQuery.length > 0;

  function selectStop(stop: Stop) {
    setIsOpen(false);
    setActiveIndex(-1);
    navigate(`/arrets/${encodeURIComponent(stop.id)}`);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const target = activeIndex >= 0 ? suggestions[activeIndex] : suggestions[0];
    if (target) {
      selectStop(target);
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (!showDropdown || suggestions.length === 0) {
      if (event.key === 'Escape') {
        setIsOpen(false);
        setActiveIndex(-1);
      }
      return;
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((current) => (current + 1) % suggestions.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((current) => (current <= 0 ? suggestions.length - 1 : current - 1));
    } else if (event.key === 'Escape') {
      event.preventDefault();
      setIsOpen(false);
      setActiveIndex(-1);
    } else if (event.key === 'Enter' && activeIndex >= 0) {
      event.preventDefault();
      selectStop(suggestions[activeIndex]);
    }
  }

  const activeOptionId =
    showDropdown && activeIndex >= 0 && suggestions[activeIndex]
      ? `${listboxId}-option-${suggestions[activeIndex].id}`
      : undefined;

  return (
    <form className="stops-search-form" role="search" onSubmit={handleSubmit}>
      <label htmlFor={inputId} className="stops-label">
        Rechercher un arrêt
      </label>

      <div className="stops-search-bar">
        <span className="stops-search-icon" aria-hidden="true">
          <svg
            viewBox="0 0 24 24"
            width="18"
            height="18"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-3.5-3.5" strokeLinecap="round" />
          </svg>
        </span>

        <input
          id={inputId}
          type="search"
          className="stops-search-input"
          value={query}
          placeholder="Ex. Nations Unies, Sidi Moumen…"
          autoComplete="off"
          role="combobox"
          aria-expanded={showDropdown}
          aria-controls={listboxId}
          aria-autocomplete="list"
          aria-activedescendant={activeOptionId}
          onChange={(event) => {
            setQuery(event.target.value);
            setIsOpen(true);
            setActiveIndex(-1);
          }}
          onFocus={() => setIsOpen(true)}
          onBlur={() => setIsOpen(false)}
          onKeyDown={handleKeyDown}
        />

        <button type="submit" className="stops-primary-btn" disabled={suggestions.length === 0}>
          Voir l’arrêt
        </button>
      </div>

      {showDropdown && (
        <ul
          id={listboxId}
          role="listbox"
          aria-label="Suggestions d’arrêts"
          className="stops-suggestions"
        >
          {suggestions.length === 0 ? (
            <li className="stops-suggestion-empty">
              Aucun arrêt trouvé pour « {debouncedQuery} ».
            </li>
          ) : (
            suggestions.map((stop, index) => {
              const isDuplicate = duplicateNames.has(normalizeText(stop.name));
              const isActive = index === activeIndex;

              return (
                <li
                  key={stop.id}
                  id={`${listboxId}-option-${stop.id}`}
                  role="option"
                  aria-selected={isActive}
                  className={
                    isActive ? 'stops-suggestion stops-suggestion-active' : 'stops-suggestion'
                  }
                  // onMouseDown évite que le blur du champ ferme la liste avant le clic.
                  onMouseDown={(event) => {
                    event.preventDefault();
                    selectStop(stop);
                  }}
                >
                  <div className="stops-suggestion-main">
                    <span className="stops-suggestion-name">{stop.name}</span>
                    {(isDuplicate || stop.arrivalOnly) && (
                      <span className="stops-suggestion-meta">
                        {stop.arrivalOnly ? 'Terminus — arrivée uniquement' : ''}
                        {stop.arrivalOnly && isDuplicate ? ' · ' : ''}
                        {isDuplicate ? `Arrêt #${stop.id}` : ''}
                      </span>
                    )}
                  </div>

                  <div className="stops-badges">
                    {stop.routeIds.map((routeId) => {
                      const route = routesById.get(routeId);
                      return (
                        <span
                          key={routeId}
                          className="badge"
                          style={
                            route
                              ? { backgroundColor: route.color, color: route.textColor }
                              : undefined
                          }
                        >
                          {route?.shortName ?? routeId}
                        </span>
                      );
                    })}
                  </div>
                </li>
              );
            })
          )}
        </ul>
      )}
    </form>
  );
}
