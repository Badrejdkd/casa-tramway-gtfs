// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useGeolocation } from './useGeolocation';

function mockGeolocation(impl: Partial<Geolocation> | undefined) {
  Object.defineProperty(navigator, 'geolocation', {
    value: impl,
    configurable: true,
  });
}

describe('useGeolocation', () => {
  it('démarre à l’état idle sans position', () => {
    const { result } = renderHook(() => useGeolocation());

    expect(result.current.status).toBe('idle');
    expect(result.current.position).toBeNull();
    expect(result.current.errorMessage).toBeNull();
  });

  it('renvoie les coordonnées quand la géolocalisation réussit puis permet de réinitialiser', () => {
    const getCurrentPosition = vi.fn((success: PositionCallback) => {
      success({
        coords: { latitude: 33.589, longitude: -7.611 },
      } as GeolocationPosition);
    });
    mockGeolocation({ getCurrentPosition });

    const { result } = renderHook(() => useGeolocation());

    act(() => {
      result.current.locate();
    });

    expect(result.current.status).toBe('success');
    expect(result.current.position).toEqual({ lat: 33.589, lon: -7.611 });
    expect(result.current.errorMessage).toBeNull();

    act(() => {
      result.current.clear();
    });

    expect(result.current.status).toBe('idle');
    expect(result.current.position).toBeNull();
  });

  it('affiche un message explicite si l’utilisateur refuse la géolocalisation', () => {
    const getCurrentPosition = vi.fn(
      (_success: PositionCallback, error?: PositionErrorCallback | null) => {
        error?.({ code: 1 } as GeolocationPositionError);
      },
    );
    mockGeolocation({ getCurrentPosition });

    const { result } = renderHook(() => useGeolocation());

    act(() => {
      result.current.locate();
    });

    expect(result.current.status).toBe('error');
    expect(result.current.position).toBeNull();
    expect(result.current.errorMessage).toBe('Autorisation de géolocalisation refusée.');
  });

  it('gère le cas où le navigateur ne supporte pas la géolocalisation', () => {
    mockGeolocation(undefined);

    const { result } = renderHook(() => useGeolocation());

    act(() => {
      result.current.locate();
    });

    expect(result.current.status).toBe('error');
    expect(result.current.errorMessage).toBe(
      'La géolocalisation n’est pas disponible sur ce navigateur.',
    );
  });
});
