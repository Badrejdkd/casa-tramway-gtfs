---
name: recharts-chart
description: Ajouter ou modifier un graphique Recharts du module Lignes (src/features/lines/), avec son calcul pur, son tableau de données et ses tests.
---

# Skill : ajouter un graphique Recharts

1. **Calcul** : écrire une fonction pure dans `lineStats.ts`, à partir des types de `../../api`. Aucun calcul métier dans le JSX.
2. **Test du calcul** : couvrir le cas nominal, l'absence de service et un passage après 24:00:00. Faire valider les valeurs attendues par le propriétaire du module.
3. **Composant** : l'ajouter dans `charts.tsx` avec `ChartFigure`, qui affiche aussi les données en tableau. Le composant reçoit ses données par props, sans hook d'API.
4. **Lisibilité** : un seul axe de valeurs, une couleur fixe par sens (`DIRECTION_COLORS`), une légende dès deux séries, unités visibles.
5. **Heures** : utiliser `formatHour` et `formatServiceTime`. Ne jamais passer une heure GTFS à `new Date()`.
6. **Test de la page** : vérifier le tableau de données ; Recharts ne dessine rien sous jsdom.
7. **Contrôles** : `npm test`, `npm run lint`, `npm run typecheck`, puis vérification visuelle à 360 px et sur ordinateur.
