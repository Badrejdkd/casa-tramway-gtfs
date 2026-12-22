import { useRoutes, useStops } from '../api';

export function HomePage() {
  const routes = useRoutes();
  const stops = useStops();

  return (
    <>
      <h1>Le réseau de Casablanca</h1>
      {stops.status === 'success' && <p>{stops.data.length} points d’arrêt dans le flux.</p>}
      {routes.status === 'loading' && <p role="status">Chargement des lignes…</p>}
      {routes.status === 'error' && (
        <div role="alert">
          <p>Impossible de charger les lignes : {routes.error.message}</p>
          <button type="button" onClick={routes.reload}>
            Réessayer
          </button>
        </div>
      )}
      {routes.status === 'empty' && <p>Aucune ligne disponible.</p>}
      {routes.status === 'success' && (
        <ul className="routes">
          {routes.data.map((route) => (
            <li key={route.id}>
              <span
                className="badge"
                style={{ backgroundColor: route.color, color: route.textColor }}
              >
                {route.shortName}
              </span>
              {route.longName}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
