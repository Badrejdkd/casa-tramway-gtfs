import type { ApiErrorBody } from '../../shared/types';

export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

/** Seul endroit du front qui appelle fetch. */
export async function getJson<T>(path: string, signal: AbortSignal): Promise<T> {
  const response = await fetch(`/api${path}`, { signal });
  if (!response.ok) {
    // Le corps peut ne pas être du JSON, par exemple si le proxy ne joint pas l'API.
    const body = (await response.json().catch(() => null)) as ApiErrorBody | null;
    throw new ApiError(body?.error.message ?? "L'API ne répond pas.", response.status);
  }
  return (await response.json()) as T;
}
