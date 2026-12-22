# Badre Elmouden : ma partie du projet

Projet Casa Tramway GTFS, cours React JS, M2 MBDS. Ce fichier complète le [README du groupe](README.md).

**Module** : A, Données et API, plus le socle de départ du projet.

## Usage de l'IA

Le code, les tests et la documentation décrits ici ont été **générés par Claude Code** à ma demande, le 22/12/2026. Ce README aussi. Le détail est dans mon [journal IA](docs/ia/badre-elmouden.md).

## Ce que contient ma partie

### Import des données (`server/gtfs/`)

- Lecture de l'archive GTFS et conversion en `data/gtfs.json`, rejouable avec `npm run gtfs:import`.
- Rapport de [qualité des données](docs/qualite-donnees.md) créé à chaque import : arrêts orphelins, noms en double, passages après minuit.
- Calcul des prochains passages à partir des fréquences et des temps de parcours, y compris après minuit.
- Date de référence quand le calendrier est expiré : même jour de semaine, dans la dernière semaine couverte.

### API Express (`server/app.ts`)

| Route | Contenu |
| --- | --- |
| `/api/routes` | Les lignes |
| `/api/routes/:id` | Une ligne : arrêts ordonnés, temps de parcours, fréquences |
| `/api/stops` | Les arrêts |
| `/api/stops/:id/departures` | Les prochains passages à un arrêt |
| `/api/shapes` | Les tracés pour la carte |
| `/api/feed` | La période couverte et la date de référence |

Paramètres et erreurs : [docs/api.md](docs/api.md). Types partagés avec le front : [shared/types.ts](shared/types.ts).

### Accès aux données côté React (`src/api/`)

- Hooks `useRoutes`, `useRoute`, `useStops`, `useDepartures`, `useShapes` et `useFeedInfo`.
- États chargement, erreur, vide et succès, avec une fonction pour réessayer.
- Rafraîchissement automatique possible, et annulation des requêtes devenues inutiles.

### Socle commun

- Configuration de Vite, TypeScript strict, ESLint, Prettier et Vitest.
- Page d'accueil minimale avec la liste des lignes, et bandeau « données non officielles ».
- Dossiers prêts pour les modules B, C et D, et règles pour les agents IA dans [AGENTS.md](AGENTS.md).

### Correction sous Windows

L'API se bloquait au lancement avec `tsx watch`. Le script `dev:api` utilise maintenant `node --watch --import tsx`.

## Tester

```bash
npm install
npm run dev
```

1. Attendre « API prête » dans le terminal.
2. Ouvrir http://localhost:5173 : les 6 lignes s'affichent.
3. Ouvrir http://localhost:5173/api/stops/66/departures?date=2026-06-16&time=06:00 : les prochains passages s'affichent en JSON.

Vérifications automatiques : `npm test`, `npm run lint` et `npm run typecheck`.

**État au 22/12/2026, lancé par Claude Code sur mon PC** : 36 tests sur 37 réussis, lint et typecheck sans erreur. Le test en échec vérifie l'heure de Casablanca : Node.js 24.12.0 a une heure d'avance, car il ne connaît pas le passage du Maroc à UTC+0. Il faut mettre Node.js à jour, puis relancer les tests.

## À compléter par moi

- [ ] Relire le code et le plan du [module A](docs/plans/2026-12-22-donnees-api.md)
- [ ] Remplir les lignes « À compléter par Badre » dans mon journal IA
- [ ] Inscrire mon nom et mon compte GitHub dans `ROLES.md` et `CODEOWNERS`
- [ ] Écrire mon skill personnel, demandé par le sujet
- [ ] Rédiger moi-même mon auto-évaluation (README du groupe) et mon retour critique (rapport)
