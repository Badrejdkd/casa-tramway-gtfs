// @vitest-environment jsdom
import { act, renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useDepartures, useRoutes, useStops } from './hooks';

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });

function mockFetch(respond: (url: string) => Response | Promise<Response>) {
  const mock = vi.fn((url: string, init?: RequestInit) => {
    void init;
    return Promise.resolve(respond(url));
  });
  vi.stubGlobal('fetch', mock);
  return mock;
}

describe('useRoutes', () => {
  it('passe de chargement à succès', async () => {
    const mock = mockFetch(() => json([{ id: 'T1' }]));
    const { result } = renderHook(() => useRoutes());
    expect(result.current.status).toBe('loading');
    await waitFor(() => expect(result.current.status).toBe('success'));
    expect(result.current).toMatchObject({ data: [{ id: 'T1' }] });
    expect(mock.mock.calls[0][0]).toBe('/api/routes');
  });

  it('expose le message de l’API, puis se rétablit avec reload', async () => {
    let failing = true;
    mockFetch(() =>
      failing ? json({ error: { code: 'INTERNAL', message: 'Panne' } }, 500) : json([{ id: 'T1' }]),
    );
    const { result } = renderHook(() => useRoutes());
    await waitFor(() => expect(result.current.status).toBe('error'));
    expect(result.current).toMatchObject({ error: { message: 'Panne', status: 500 } });
    failing = false;
    act(() => result.current.reload());
    await waitFor(() => expect(result.current.status).toBe('success'));
  });
});

describe('useStops', () => {
  it('distingue une liste vide', async () => {
    mockFetch(() => json([]));
    const { result } = renderHook(() => useStops());
    await waitFor(() => expect(result.current.status).toBe('empty'));
  });

  it('gère une réponse d’erreur qui n’est pas du JSON', async () => {
    mockFetch(() => new Response('Bad gateway', { status: 502 }));
    const { result } = renderHook(() => useStops());
    await waitFor(() => expect(result.current.status).toBe('error'));
    expect(result.current).toMatchObject({ error: { message: "L'API ne répond pas." } });
  });
});

describe('useDepartures', () => {
  const response = (id: string, count = 1) =>
    json({ stop: { id }, departures: Array.from({ length: count }, () => ({ routeId: 'T1' })) });

  it('n’appelle pas l’API sans arrêt', () => {
    const mock = mockFetch(() => response('66'));
    const { result } = renderHook(() => useDepartures(null));
    expect(result.current.status).toBe('loading');
    expect(mock).not.toHaveBeenCalled();
  });

  it('transmet les options et distingue l’absence de passage', async () => {
    const mock = mockFetch(() => response('66', 0));
    const { result } = renderHook(() => useDepartures('66', { date: '2026-06-16', limit: 5 }));
    await waitFor(() => expect(result.current.status).toBe('empty'));
    expect(mock.mock.calls[0][0]).toBe('/api/stops/66/departures?date=2026-06-16&limit=5');
  });

  it('ignore la réponse tardive de l’arrêt précédent', async () => {
    let answerSlow: (r: Response) => void = () => undefined;
    const slow = new Promise<Response>((resolve) => (answerSlow = resolve));
    mockFetch((url) => (url.includes('/66/') ? slow : response('99')));
    const { result, rerender } = renderHook(({ id }) => useDepartures(id), {
      initialProps: { id: '66' },
    });
    rerender({ id: '99' });
    await waitFor(() => expect(result.current.status).toBe('success'));
    await act(async () => {
      answerSlow(response('66'));
      await slow;
    });
    expect(result.current).toMatchObject({ data: { stop: { id: '99' } } });
  });

  it('se rafraîchit à intervalle régulier et s’arrête au démontage', async () => {
    vi.useFakeTimers();
    const mock = mockFetch(() => response('66'));
    const { unmount } = renderHook(() => useDepartures('66', { refreshMs: 30_000 }));
    await act(() => vi.advanceTimersByTimeAsync(30_000));
    expect(mock).toHaveBeenCalledTimes(2);
    await act(() => vi.advanceTimersByTimeAsync(30_000));
    expect(mock).toHaveBeenCalledTimes(3);
    unmount();
    await vi.advanceTimersByTimeAsync(60_000);
    expect(mock).toHaveBeenCalledTimes(3);
  });
});
