import { useCallback, useEffect, useState } from 'react';

export const FAVORITES_STORAGE_KEY = 'casa-tramway:favorites';

function readFavorites(): string[] {
  try {
    const raw = window.localStorage.getItem(FAVORITES_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is string => typeof item === 'string');
  } catch {
    return [];
  }
}

/**
 * Gère les IDs d'arrêts favoris persistés dans localStorage.
 */
export function useFavorites() {
  const [favoriteIds, setFavoriteIds] = useState<string[]>(readFavorites);

  useEffect(() => {
    try {
      window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favoriteIds));
    } catch {
      // Ignore si localStorage est indisponible (navigation privée stricte, quota plein).
    }
  }, [favoriteIds]);

  const isFavorite = useCallback((stopId: string) => favoriteIds.includes(stopId), [favoriteIds]);

  const toggleFavorite = useCallback((stopId: string) => {
    setFavoriteIds((current) =>
      current.includes(stopId) ? current.filter((id) => id !== stopId) : [...current, stopId],
    );
  }, []);

  const removeFavorite = useCallback((stopId: string) => {
    setFavoriteIds((current) => current.filter((id) => id !== stopId));
  }, []);

  return { favoriteIds, isFavorite, toggleFavorite, removeFavorite };
}
