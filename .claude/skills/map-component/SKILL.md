# Skill : Créer un composant du module Carte avec son test

Utiliser ce skill avant d'ajouter ou de modifier un composant dans `src/features/map/`.

## Règles obligatoires

1. **Découplage des données** : les composants d'affichage (`LineFilter`, `TransitMap`, `NearbyStopsPanel`) ne doivent pas appeler directement les hooks de `src/api/`. Seule `MapPage.tsx` consomme `useRoutes()`, `useShapes()` et `useStops()` et passe les données par props.
2. **Contrat d'API strict** : importer les types depuis `../../api` (`TransitRoute`, `RouteShape`, `Stop`). Ne jamais utiliser `fetch` ni lire de fichiers GTFS.
3. **Couleurs du réseau** : utiliser `route.color` et `route.textColor` issus du flux GTFS, sans coder de couleurs de lignes en dur.
4. **TypeScript strict et qualité** :
   - Aucun `any`, aucun `console.log`.
   - Code et identifiants en anglais, textes affichés et commentaires en français.
   - Composants en PascalCase, hooks en `useXxx`.
5. **Accessibilité et responsive** :
   - Boutons et filtres utilisables au clavier (`type="button"`, `aria-pressed`, `aria-label`).
   - Liens vers les fiches arrêts via `<Link to={`/arrets/${encodeURIComponent(stop.id)}`}>`.
   - Interface utilisable dès 360 px de largeur.

## Test associé (`Nom.test.tsx`)

- Placer le fichier de test à côté du composant (`Nom.test.tsx`).
- Utiliser Vitest et React Testing Library (`render`, `screen`, `fireEvent`).
- Pour les composants qui utilisent `react-leaflet`, mocker `react-leaflet` dans le test afin de vérifier les props transmises (couleurs, positions, filtres, liens) sans dépendre du rendu Canvas/SVG de Leaflet sous jsdom.
- Couvrir les cas nominaux et les cas limites (liste vide, sélection/désélection, erreur).

## Vérification finale

Après chaque modification, exécuter :

```bash
npm run typecheck
npm run lint
npm test
```
