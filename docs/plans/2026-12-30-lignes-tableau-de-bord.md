# Plan : module D, Lignes et tableau de bord

> Plan proposé par Claude Code, **à relire et corriger** par le propriétaire du module avant la fusion.

## But

Consulter une ligne (arrêts ordonnés, grille horaire par jour de service) et comprendre son offre (fréquence par tranche horaire, amplitude, temps de parcours) avec Recharts.

## Contraintes

- Données lues uniquement par `useRoutes()`, `useRoute()` et `useFeedInfo()`.
- Aucun changement de `shared/types.ts`, de `server/` ni de `src/api/`.
- Calculs dans des fonctions pures testées (`lineStats.ts`).

## Ce que contiennent réellement les données

- Une rame part à `start`, `start + headway`… strictement avant `end` : même règle que `passagesFrom` côté API.
- Des rames arrivent après 24:00:00 : ces heures restent dans le jour de service et s'affichent « 0 h (+1) ».
- Tous les écarts entre arrêts sont identiques dans le flux : la page signale que le temps de parcours est approximatif.
- Au dernier arrêt, la rame termine sa course : il n'est pas proposé dans la grille horaire.

## Étapes

1. `lineStats.ts` et ses tests : départs, fréquence par heure, amplitude, grille, formats d'heure.
2. Page `/lignes/:id` : arrêts, choix du sens, du jour et de l'arrêt, grille horaire.
3. Page `/lignes` : tableau de bord d'une ligne, chiffres clés et 3 graphiques, chacun avec son tableau de données.
4. Intégration : routes dans `src/App.tsx`, lien « Lignes » dans `src/components/Layout.tsx`.

## Décisions

| Sujet | Choix | Raison |
| --- | --- | --- |
| Ligne du tableau de bord | Paramètre d'URL `?ligne=T1` | Partageable, compatible avec le bouton Retour |
| Jour par défaut | Type de jour de la date de référence | Cohérent avec les prochains passages |
| Couleurs des sens | Deux couleurs fixes, pas `route_color` | Le jaune de T2 est illisible sur fond blanc |
| Accessibilité | Un tableau dépliable sous chaque graphique | Un graphique SVG ne suffit pas à un lecteur d'écran |
| Jours fériés | Non détectés, choix manuel « Dimanche et fêtes » | Le contrat d'API n'expose pas le service actif d'une date |
