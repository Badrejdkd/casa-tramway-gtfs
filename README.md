# Casa Tramway GTFS

Application React de consultation du réseau Casa Tramway (Casablanca), à partir d'un flux GTFS **communautaire et non officiel**. Projet de groupe, cours React JS, M2 MBDS.

## Lancer le projet

Node.js 22.22.2 ou plus récent.

```bash
npm install
npm run dev
```

Front : http://localhost:5173. API : http://127.0.0.1:3101/api.

### « L'API ne répond pas »

1. L'API met parfois quelques secondes à démarrer : attendre « API prête » dans le terminal, puis cliquer sur « Réessayer ».
2. Si le terminal indique que l'API n'a pas démarré, le port est sans doute occupé. Créer un fichier `.env` contenant `API_PORT=3202`, puis relancer `npm run dev`.
3. Lancer `npm run dev`, et non `npm run dev:web` ou `npx vite`, qui ne démarrent que le front.

## Commandes

| Commande | Rôle |
| --- | --- |
| `npm run dev` | Importe le GTFS, puis lance l'API et le front |
| `npm test` | Tests |
| `npm run lint` | ESLint et Prettier |
| `npm run typecheck` | TypeScript strict |
| `npm run build` | Construit le front |
| `npm run gtfs:import` | Rejoue l'import depuis l'archive versionnée |
| `npm run gtfs:download` | Télécharge la dernière archive, puis importe |

## Documentation

[API et hooks](docs/api.md) · [Qualité des données](docs/qualite-donnees.md) · [Plan du module A](docs/plans/2026-12-22-donnees-api.md) · [Rôles](ROLES.md) · [Règles pour les agents IA](AGENTS.md)

## Dépendances ajoutées à la stack du cours

| Paquet | Raison | Licence |
| --- | --- | --- |
| `csv-parse` | Lire les CSV du GTFS, guillemets compris | MIT |
| `fflate` | Ouvrir l'archive zip sans outil système | MIT |
| `tsx` | Exécuter l'API et les scripts TypeScript | MIT |
| `concurrently` | Lancer API et front en une commande | MIT |
| `supertest` | Tester les routes Express | MIT |

TypeScript reste en 6.0, car `typescript-eslint` 8 n'accepte pas encore la version 7.

## Contributions

| Membre | Module | Contributions | Auto-évaluation |
| --- | --- | --- | --- |
| À compléter | A, Données et API | | |
| À compléter | B, Arrêts et passages | | |
| À compléter | C, Carte | | |
| À compléter | D, Lignes et tableau de bord | | |

## Vidéo

Lien à ajouter.
