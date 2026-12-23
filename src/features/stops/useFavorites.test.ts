// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { FAVORITES_STORAGE_KEY, useFavorites } from './useFavorites';

describe('useFavorites', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('ajoute, détecte puis retire un favori et le persiste dans localStorage', () => {
    const { result } = renderHook(() => useFavorites());

    expect(result.current.favoriteIds).toEqual([]);
    expect(result.current.isFavorite('66')).toBe(false);

    act(() => {
      result.current.toggleFavorite('66');
    });

    expect(result.current.favoriteIds).toEqual(['66']);
    expect(result.current.isFavorite('66')).toBe(true);
    expect(JSON.parse(window.localStorage.getItem(FAVORITES_STORAGE_KEY) ?? '[]')).toEqual(['66']);

    act(() => {
      result.current.removeFavorite('66');
    });

    expect(result.current.favoriteIds).toEqual([]);
    expect(result.current.isFavorite('66')).toBe(false);
  });

  it('repart d’une liste vide si localStorage contient du JSON invalide', () => {
    window.localStorage.setItem(FAVORITES_STORAGE_KEY, '{invalide');

    const { result } = renderHook(() => useFavorites());

    expect(result.current.favoriteIds).toEqual([]);
  });
});
