# Module C — Carte (`src/features/map/`)

Page `/carte` permettant d'explorer le réseau Casa Tramway sur une carte `react-leaflet`.

## Fichiers

- `MapPage.tsx` : page principale `/carte`, consomme `useRoutes()`, `useShapes()` et `useStops()` depuis `src/api/`.
- `TransitMap.tsx` : composant carte découplé des données (tracés aux couleurs `route_color`, marqueurs d'arrêts cliquables vers `/arrets/:id`, position utilisateur).
- `LineFilter.tsx` : barre de filtre par ligne découplée des données, accessible au clavier.
- `NearbyStopsPanel.tsx` : panneau « Arrêts proches » avec distances, recentrage sur la carte et liens vers `/arrets/:id`.
- `useGeolocation.ts` : hook personnalisé pour `navigator.geolocation`.
- `mapUtils.ts` : fonctions pures de filtrage et de calcul de distance (Haversine).
- `map.css` : styles responsive (mobile 360 px et ordinateur).

## Tests

```bash
npx vitest run src/features/map/
```
