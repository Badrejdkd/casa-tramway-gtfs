# Dépendances

Contrôle du 22/12/2026 sur le registre npm, fait par Claude Code. Les 28 paquets directs existent et aucune version installée n'est marquée obsolète. `npm audit` : 0 vulnérabilité.

Ce contrôle a été fait **après** l'installation. Pour toute nouvelle dépendance, le faire avant, puis ajouter une ligne ici.

| Paquet | Usage | Version installée | Publiée le | Licence |
| --- | --- | --- | --- | --- |
| [`csv-parse`](https://www.npmjs.com/package/csv-parse) | production | 7.0.3 | 2026-09-25 | MIT |
| [`express`](https://www.npmjs.com/package/express) | production | 5.3.0 | 2026-10-09 | MIT |
| [`fflate`](https://www.npmjs.com/package/fflate) | production | 0.8.4 | 2026-12-07 | MIT |
| [`leaflet`](https://www.npmjs.com/package/leaflet) | production | 1.9.4 | 2023-05-18 | BSD-2-Clause |
| [`react`](https://www.npmjs.com/package/react) | production | 19.3.1 | 2026-10-14 | MIT |
| [`react-dom`](https://www.npmjs.com/package/react-dom) | production | 19.3.1 | 2026-10-14 | MIT |
| [`react-leaflet`](https://www.npmjs.com/package/react-leaflet) | production | 5.0.0 | 2024-12-14 | Hippocratic-2.1 |
| [`react-router`](https://www.npmjs.com/package/react-router) | production | 8.5.5 | 2026-12-16 | MIT |
| [`recharts`](https://www.npmjs.com/package/recharts) | production | 3.11.3 | 2026-11-29 | MIT |
| [`@eslint/js`](https://www.npmjs.com/package/@eslint/js) | développement | 10.0.1 | 2026-02-06 | MIT |
| [`@testing-library/dom`](https://www.npmjs.com/package/@testing-library/dom) | développement | 10.4.2 | 2026-09-13 | MIT |
| [`@testing-library/jest-dom`](https://www.npmjs.com/package/@testing-library/jest-dom) | développement | 8.0.0 | 2026-11-19 | MIT |
| [`@testing-library/react`](https://www.npmjs.com/package/@testing-library/react) | développement | 16.3.3 | 2026-08-27 | MIT |
| [`@types/express`](https://www.npmjs.com/package/@types/express) | développement | 5.0.6 | 2025-12-01 | MIT |
| [`@types/leaflet`](https://www.npmjs.com/package/@types/leaflet) | développement | 1.9.23 | 2026-11-25 | MIT |
| [`@types/node`](https://www.npmjs.com/package/@types/node) | développement | 22.20.8 | 2026-12-10 | MIT |
| [`@types/react`](https://www.npmjs.com/package/@types/react) | développement | 19.3.4 | 2026-12-14 | MIT |
| [`@types/react-dom`](https://www.npmjs.com/package/@types/react-dom) | développement | 19.3.0 | 2026-09-09 | MIT |
| [`@types/supertest`](https://www.npmjs.com/package/@types/supertest) | développement | 7.2.1 | 2026-07-14 | MIT |
| [`@vitejs/plugin-react`](https://www.npmjs.com/package/@vitejs/plugin-react) | développement | 6.4.0 | 2026-12-22 | MIT |
| [`concurrently`](https://www.npmjs.com/package/concurrently) | développement | 10.1.0 | 2026-12-02 | MIT |
| [`eslint`](https://www.npmjs.com/package/eslint) | développement | 10.17.0 | 2026-12-11 | MIT |
| [`eslint-config-prettier`](https://www.npmjs.com/package/eslint-config-prettier) | développement | 10.2.0 | 2026-12-08 | MIT |
| [`eslint-plugin-react-hooks`](https://www.npmjs.com/package/eslint-plugin-react-hooks) | développement | 7.1.1 | 2026-04-17 | MIT |
| [`jsdom`](https://www.npmjs.com/package/jsdom) | développement | 31.3.0 | 2026-12-13 | MIT |
| [`prettier`](https://www.npmjs.com/package/prettier) | développement | 3.10.3 | 2026-12-14 | MIT |
| [`supertest`](https://www.npmjs.com/package/supertest) | développement | 7.3.2 | 2026-11-07 | MIT |
| [`tsx`](https://www.npmjs.com/package/tsx) | développement | 4.23.16 | 2026-12-12 | MIT |
| [`typescript`](https://www.npmjs.com/package/typescript) | développement | 6.0.3 | 2026-04-16 | Apache-2.0 |
| [`typescript-eslint`](https://www.npmjs.com/package/typescript-eslint) | développement | 8.77.0 | 2026-12-21 | MIT |
| [`vite`](https://www.npmjs.com/package/vite) | développement | 8.4.5 | 2026-12-21 | MIT |
| [`vitest`](https://www.npmjs.com/package/vitest) | développement | 5.1.2 | 2026-11-25 | MIT |

- TypeScript reste en 6.0 : `typescript-eslint` exige une version inférieure à 6.1.
- `@types/node` reste en 22, la version minimale de Node.js du projet.
- `jsdom` demande Node.js 22.22.2+, 24.15.0+ ou 26+ : une version 24 plus ancienne n'est pas prise en charge.
- Raisons des paquets ajoutés à la stack du cours : voir le [README](../README.md).
