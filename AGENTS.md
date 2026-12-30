# Règles du projet pour les agents IA

## Stack

React 19 + Vite, React Router, Express, TypeScript strict, Vitest + React Testing Library. Prévu : react-leaflet (carte), Recharts (graphiques).

## Commandes

`npm run dev`, `npm test`, `npm run lint`, `npm run typecheck`. Lancer les trois dernières après chaque modification.

## Structure

- `shared/types.ts` : contrat de l'API
- `server/gtfs/` : import et calculs, en fonctions pures
- `server/app.ts` : routes Express
- `src/api/` : hooks de données, seul accès à l'API
- `src/features/{stops,map,lines}/` : un dossier par module
- `src/components/` : composants partagés
- `docs/plans/` : plans relus avant le code

## Conventions

- Composants et types en PascalCase, hooks en `useXxx`, code en anglais, textes affichés et commentaires en français.
- Tests à côté du code : `Nom.test.ts(x)`.
- Commits : Conventional Commits, avec `Assisted-by: <outil> (<usage>)` si le contenu est surtout généré.
- Branches : `<module>/<initiales>-<sujet>`.

## Contrat d'API

- Routes et paramètres : `docs/api.md`. Types : `shared/types.ts`.
- Le front n'utilise que les hooks exportés par `src/api/`.
- Tout changement validé met à jour, dans la même PR, les types, les routes, les hooks, les tests et `docs/api.md`.

## Règles IA

- Journal : une entrée par usage significatif dans `docs/ia/<nom>.md`, d'après `docs/ia/MODELE.md`. Ne jamais inventer une relecture ou une vérification faite par un membre.
- Vérification : tout code généré a un test, ou une vérification décrite dans la PR.
- Chiffres : ceux du rapport viennent du code, par exemple `docs/qualite-donnees.md` créé par `npm run gtfs:import`, jamais d'une réponse d'IA.
- Dépendances : avant d'installer, vérifier existence, maintenance et licence sur npm, puis ajouter une ligne à `docs/dependances.md`.
- Confidentialité : ne jamais lire, afficher ni coller un `.env`, un token ou des données personnelles.
- Ne jamais rédiger l'auto-évaluation ni le retour critique individuel d'un membre.

## Interdits

- Pas de `fetch` hors de `src/api/` (bloqué par ESLint).
- Pas de lecture des fichiers GTFS depuis le front.
- Pas de changement de `shared/types.ts` ou des routes sans issue validée par les 4 membres.
- Pas de `any`, pas de `console.log`, pas de fichier `.js` hors configuration.
- Un agent ne commite pas, ne fusionne pas et ne pousse pas sur `main`.

## Pièges GTFS

- Les départs viennent de `frequencies.txt`. Les 05:00 de `stop_times.txt` ne sont pas de vrais horaires.
- Une heure peut dépasser 24:00:00 : ne pas la passer à `new Date()`.
- Le Maroc est passé à UTC+0 permanent le 20/09/2026. Un Node.js trop ancien affiche une heure de trop (un test le détecte).
- Le calendrier régulier est expiré : utiliser la date de référence de `/api/feed`.

## Outils connectés

| Outil | Usage | Membre |
| --- | --- | --- |
| Navigateur intégré à Claude Code | Vérifier la page d'accueil en local | Badre Elmouden |
| Navigateur intégré à Claude Code | Lire le sujet, vérifier les pages `/lignes` en local | Houssame Tachfine |

À compléter par chaque membre (serveurs MCP, sous-agents, navigateur piloté).
