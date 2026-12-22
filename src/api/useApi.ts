import { useCallback, useEffect, useState } from 'react';
import { getJson } from './client';

/** Un seul état à la fois : impossible d'être en erreur et en chargement. */
export type ApiState<T> =
  | { status: 'loading' }
  | { status: 'error'; error: Error }
  | { status: 'empty'; data: T }
  | { status: 'success'; data: T };

export type ApiResult<T> = ApiState<T> & { reload: () => void };

interface Options<T> {
  isEmpty?: (data: T) => boolean;
  /** Rafraîchissement automatique, en millisecondes. */
  refreshMs?: number;
}

type Settled<T> = { path: string } & ({ data: T } | { error: Error });

/**
 * Charge une ressource de l'API. `path` à null : aucune requête, état « loading ».
 * Un rechargement garde les données affichées ; un changement de `path` repasse en chargement.
 */
export function useApi<T>(path: string | null, options: Options<T> = {}): ApiResult<T> {
  const { isEmpty, refreshMs } = options;
  const [settled, setSettled] = useState<Settled<T> | null>(null);
  const [version, setVersion] = useState(0);
  const reload = useCallback(() => setVersion((v) => v + 1), []);

  useEffect(() => {
    if (path === null) return;
    // Annule la requête si path change ou si le composant est démonté :
    // une réponse ancienne ne peut pas écraser une plus récente.
    const controller = new AbortController();
    getJson<T>(path, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setSettled({ path, data });
      })
      .catch((cause: unknown) => {
        if (controller.signal.aborted) return;
        setSettled({ path, error: cause instanceof Error ? cause : new Error(String(cause)) });
      });
    return () => controller.abort();
  }, [path, version]);

  useEffect(() => {
    if (!refreshMs) return;
    const timer = setInterval(reload, refreshMs);
    return () => clearInterval(timer);
  }, [refreshMs, reload]);

  if (settled === null || settled.path !== path) return { status: 'loading', reload };
  if ('error' in settled) return { status: 'error', error: settled.error, reload };
  const status = isEmpty?.(settled.data) ? 'empty' : 'success';
  return { status, data: settled.data, reload };
}
