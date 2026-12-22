# Plan : module A, Données & API

> Plan proposé par Claude Code, **à relire et corriger** par le propriétaire du module avant le premier commit.

## But

Fournir aux modules B, C et D des données GTFS propres par des hooks typés, sans qu'ils lisent les fichiers GTFS ni appellent `fetch`.

## Ce que contient réellement le flux (vérifié sur l'archive du producteur)

- Un trajet type par ligne, direction et type de jour. Les vrais départs viennent de `frequencies.txt`.
- `stop_times.txt` commence toujours à 05:00 : seuls les **écarts** entre arrêts comptent.
- `calendar.txt` ne couvre que du 31/05/2026 au 30/06/2026. `calendar_dates.txt` ajoute les dimanches et jours fériés du 01/01 au 27/12/2026.
- Aucune heure brute ne dépasse 24:00:00, mais les passages **calculés** la dépassent (dernier départ + temps de parcours).

## Étapes

1. `shared/types.ts` : contrat partagé entre front et API.
2. `server/gtfs/import.ts` : zip -> modèle JSON (`data/gtfs.json`), rejouable avec `npm run gtfs:import`.
3. `server/gtfs/quality.ts` : contrôles et rapport `docs/qualite-donnees.md`.
4. `server/gtfs/{time,calendar,departures}.ts` : fonctions pures, testées.
5. `server/app.ts` : routes Express.
6. `src/api/` : client, `useApi`, puis `useRoutes`, `useStops`, `useDepartures` et les hooks utiles à C et D.

## Décisions

| Sujet | Choix | Raison |
| --- | --- | --- |
| Stockage | JSON chargé en mémoire | Environ 900 `stop_times` : une base SQL n'apporterait rien |
| Date expirée | Date de référence : même jour de semaine, dans les 7 derniers jours de `calendar.txt` | Garde la différence semaine / samedi / dimanche |
| Après minuit | On calcule les jours de service J-1, J et J+1 | À 00:05, le passage appartient au service de la veille |
| Fin de plage de fréquence | Exclue | La plage suivante commence à la même heure : évite les doublons |
| Terminus d'arrivée | Pas de prochain passage | On ne peut pas monter dans une rame qui termine sa course |
