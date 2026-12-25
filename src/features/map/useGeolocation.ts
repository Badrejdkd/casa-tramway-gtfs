import { useCallback, useState } from 'react';
import type { Coordinates } from './mapUtils';

export type GeolocationStatus = 'idle' | 'loading' | 'success' | 'error';

export interface GeolocationResult {
  status: GeolocationStatus;
  position: Coordinates | null;
  errorMessage: string | null;
  locate: () => void;
  clear: () => void;
}

function getErrorMessage(code: number): string {
  switch (code) {
    case 1:
      return 'Autorisation de géolocalisation refusée.';
    case 2:
      return 'Position indisponible pour le moment.';
    case 3:
      return 'Délai de géolocalisation dépassé.';
    default:
      return 'Impossible de récupérer votre position.';
  }
}

/**
 * Hook de géolocalisation navigateur utilisé pour trouver les arrêts proches.
 */
export function useGeolocation(): GeolocationResult {
  const [status, setStatus] = useState<GeolocationStatus>('idle');
  const [position, setPosition] = useState<Coordinates | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const locate = useCallback(() => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setStatus('error');
      setPosition(null);
      setErrorMessage('La géolocalisation n’est pas disponible sur ce navigateur.');
      return;
    }

    setStatus('loading');
    setErrorMessage(null);

    navigator.geolocation.getCurrentPosition(
      (geoPosition) => {
        setPosition({
          lat: geoPosition.coords.latitude,
          lon: geoPosition.coords.longitude,
        });
        setStatus('success');
      },
      (error) => {
        setPosition(null);
        setStatus('error');
        setErrorMessage(getErrorMessage(error.code));
      },
      { enableHighAccuracy: false, timeout: 10_000, maximumAge: 60_000 },
    );
  }, []);

  const clear = useCallback(() => {
    setStatus('idle');
    setPosition(null);
    setErrorMessage(null);
  }, []);

  return { status, position, errorMessage, locate, clear };
}
