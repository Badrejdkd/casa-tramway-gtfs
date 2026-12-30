# Module D — Lignes et tableau de bord (`src/features/lines/`)

- `/lignes` : tableau de bord d'une ligne (`?ligne=T1`), avec 3 graphiques Recharts.
- `/lignes/:id` : arrêts ordonnés et grille horaire par jour de service.

## Fichiers

- `lineStats.ts` : calculs purs (départs, fréquence par heure, amplitude, grille horaire, formats).
- `useServiceChoice.ts` : type de jour affiché, par défaut celui de la date de référence.
- `LinePage.tsx`, `LinesDashboardPage.tsx` : pages, seules à lire `useRoute()` et `useRoutes()`.
- `charts.tsx`, `Timetable.tsx`, `ChoiceGroup.tsx`, `LineState.tsx` : composants d'affichage.

## Limites

- Les jours fériés ne sont pas détectés : choisir « Dimanche et fêtes ».
- Le flux donne le même écart entre tous les arrêts : les temps de parcours sont approximatifs.

## Tests

```bash
npx vitest run src/features/lines/
```
