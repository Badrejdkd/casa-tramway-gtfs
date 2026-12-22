# Journal IA : Badre Elmouden

> Journal préparé par Claude Code à partir des messages réellement envoyés. Les prompts sont cités tels quels, avec l'heure de Casablanca (UTC+0).
> Les lignes **« À compléter par Badre »** ne peuvent être remplies que par moi : ce que j'ai relu, gardé, modifié et vérifié moi-même.

## 2026-12-22 : socle du projet et module A

- **Outil et modèle** : Claude Code, Claude Opus 5.6 (modèle noté à la génération, non revérifié depuis)
- **Objectif** : démarrer le projet avec le module Données et API
- **Prompt (19:35)** : « sachant on est un groupe de 4personne je vai debuter le projet vous pouvez creer la parti 1 ? », avec un fichier joint
- **Produit par l'IA** : plan, import GTFS, API, hooks, tests, page d'accueil minimale, documentation
- **Vérifié par l'IA** : tests relancés sur mon PC, 36 réussis sur 37 ; lint et typecheck sans erreur. Import rejoué sur une copie : `gtfs.json` et `qualite-donnees.md` identiques à ceux du dossier
- **Gardé ou modifié** : À compléter par Badre
- **Vérifié par moi** : À compléter par Badre

## 2026-12-22 : correction de « L'API ne répond pas » sous Windows

- **Outil et modèle** : Claude Code, Claude Opus 5.6
- **Objectif** : afficher les lignes sur mon PC
- **Prompts** : deux captures d'écran sans texte (19:49 et 19:54), qui montrent « L'API ne répond pas », puis « travaille dans ce dossier local » (19:56)
- **Produit par l'IA** : diagnostic (`tsx watch` se bloque quand `concurrently` le lance sous Windows) et une ligne changée dans `package.json` : `dev:api` utilise `node --watch --import tsx`
- **Vérifié par l'IA** : application lancée sur une copie temporaire, les 6 lignes s'affichent dans le navigateur
- **Limite connue** : le test du fuseau du Maroc échoue avec Node.js 24.12.0, trop ancien
- **Gardé ou modifié** : À compléter par Badre
- **Vérifié par moi** : À compléter par Badre

## 2026-12-22 : README de ma partie

- **Outil et modèle** : Claude Code, Claude Opus 5.6
- **Objectif** : décrire ma partie du projet
- **Prompt (20:07)** : « ajoute un readme badre elmouden qui contient de que jai fait », avec un fichier joint
- **Produit par l'IA** : `README-badre-elmouden.md`
- **Vérifié par l'IA** : contenu comparé aux fichiers du dossier ; tests, lint et typecheck relancés
- **Gardé ou modifié** : À compléter par Badre
- **Vérifié par moi** : À compléter par Badre

## 2026-12-22 : conformité aux obligations IA et journal

- **Outil et modèle** : Claude Code, Claude Opus 5.6
- **Objectif** : respecter les 6 obligations de la charte
- **Prompts** : le texte des 6 obligations du sujet, collé sans autre consigne (20:11), puis « je veux que tu ajoute autre prompt dans doc/ai/badre elmouden » (20:13)
- **Produit par l'IA** : règles IA dans `AGENTS.md`, modèle de PR, `docs/dependances.md`, `.gitignore` élargi à tous les `.env.*`, ce journal
- **Vérifié par l'IA** : 28 dépendances contrôlées sur npm, `npm audit` sans vulnérabilité, recherche de secrets sans résultat, règles `.gitignore` testées dans un dépôt temporaire
- **Gardé ou modifié** : À compléter par Badre
- **Vérifié par moi** : À compléter par Badre

## 2026-12-22 : guide d'explication du code

- **Outil et modèle** : Claude Code, Claude Opus 5.6
- **Objectif** : comprendre le code de mon module, fichier par fichier
- **Prompt (20:18)** : « donne moi le code a copier coller dans cahque dossier avec explication »
- **Produit par l'IA** : une page web hors du dépôt, avec le code des 35 fichiers de mon module et du socle, leur explication, des questions pour m'entraîner et la structure vide d'un skill. Aucun fichier de code modifié
- **Vérifié par l'IA** : code du guide identique à celui du dossier. Projet recréé à partir du guide dans un dossier temporaire : import, lint et typecheck sans erreur, 36 tests réussis sur 37 (même échec du fuseau du Maroc)
- **Gardé ou modifié** : À compléter par Badre
- **Vérifié par moi** : À compléter par Badre

## 2026-12-22 : vérification de la partie 1

- **Outil et modèle** : Claude Code (modèle non vérifié)
- **Objectif** : savoir si le code correspond au rôle A du sujet
- **Prompts** : « verifie si tout cela correspend bien au parti 1 » (20:24), puis « ajoute cela au badre elmouden » (20:28)
- **Produit par l'IA** : un bilan dans le chat et cette entrée. Aucun fichier de code modifié
- **Vérifié par l'IA**, sur une copie du dossier : code conforme au rôle A ; 5 390 cas de prochains passages recalculés depuis le GTFS brut, sans écart ; 36 tests réussis sur 37 (même échec du fuseau du Maroc)
- **Écarts trouvés, non corrigés à ce stade** :
  - tests manquants : « vide » pour `useRoutes`, « chargement » et « succès » pour `useStops`, « erreur » pour `useDepartures`
  - 8 jours fériés de juillet à décembre 2026 affichés avec les horaires d'un jour normal
  - deux dates fausses dans ce journal
- **Gardé ou modifié** : À compléter par Badre
- **Vérifié par moi** : À compléter par Badre

## Questions courtes, sans code produit

Outil : Claude. Modèle : Claude Opus 5.6 à partir de 20:16, non vérifié pour les précédentes. Ce que j'ai gardé ou vérifié : À compléter par Badre.

| Date et heure | Prompt | Réponse |
| --- | --- | --- |
| 2026-11-22 17:24 | « on ce basant de ce projet donne moi le titre a poser dzns le repo github » (2 fichiers joints) | Nom proposé : `casa-tramway-gtfs`, avec une description |
| 2026-1-22 19:45 | « ou est le projet » | À compléter par Badre |
| 2026-12-22 20:06 | « comment tester cela » | Étapes pour tester le site, l'API et les tests automatiques |
| 2026-12-22 20:16 | « explique moi le principe » | Explication du trajet des données (GTFS, import, API, hooks, pages) et du calcul des passages dans `server/gtfs/departures.ts` |
| 2026-12-22 20:16 | « donne moi les dossier et fichier a creer » | Liste des fichiers déjà en place et de ceux à créer par module |
| 2026-12-22 20:22 | « donne moi la commende pour pusher dans le main » (avec le lien du repo GitHub), puis « deja configurer » (20:23) | Commandes Git du premier commit et du push, données dans le chat et non exécutées par Claude |
