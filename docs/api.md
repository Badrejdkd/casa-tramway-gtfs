# API

Base : `/api` (port 3101, relayé par Vite sur le port 5173). Les types de réponse sont dans [`shared/types.ts`](../shared/types.ts).

| Route | Réponse | Hook React |
| --- | --- | --- |
| `GET /feed` | `FeedInfo` : période couverte, date de référence | `useFeedInfo()` |
| `GET /routes` | `TransitRoute[]` | `useRoutes()` |
| `GET /routes/:id` | `RouteDetail` : arrêts ordonnés, temps de parcours, fréquences | `useRoute(id)` |
| `GET /shapes` | `RouteShape[]` : tracés pour la carte | `useShapes()` |
| `GET /stops` | `Stop[]` | `useStops()` |
| `GET /stops/:id/departures` | `DeparturesResponse` | `useDepartures(id, options)` |

`/stops`, `/routes` et `/stops/:id/departures` sont demandées par le sujet. `/feed`, `/routes/:id` et `/shapes` s'y ajoutent, car la carte et les fiches lignes ont besoin de ces données.

## Paramètres de `/stops/:id/departures`

| Paramètre | Format | Par défaut |
| --- | --- | --- |
| `date` | `AAAA-MM-JJ` | date de référence |
| `time` | `HH:MM` | heure actuelle à Casablanca |
| `limit` | 1 à 20 | 3 passages **par ligne et par direction** |

Exemple : `/api/stops/66/departures?date=2026-06-16&time=06:00&limit=3`

Un jour sans service donne `200` et `departures: []` (état `empty` du hook).

## Erreurs

`{ "error": { "code": "NOT_FOUND" | "BAD_REQUEST" | "INTERNAL", "message": "..." } }`, avec le statut 404, 400 ou 500.

## Utiliser un hook

```tsx
const departures = useDepartures(stopId, { refreshMs: 30_000 });

if (departures.status === 'loading') return <p role="status">Chargement…</p>;
if (departures.status === 'error') return <button onClick={departures.reload}>Réessayer</button>;
if (departures.status === 'empty') return <p>Aucun passage prévu.</p>;
return <List items={departures.data.departures} />;
```

## Date de référence

`calendar.txt` s'arrête le 30/06/2026. Après cette date, l'API prend le même jour de semaine dans la dernière semaine couverte, et `/feed` renvoie `simulated: true`. Pour forcer une date : `GTFS_REFERENCE_DATE=2026-06-16 npm run dev`.
