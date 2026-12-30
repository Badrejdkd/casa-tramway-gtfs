import { ApiError } from '../../api';

export function LoadingState({ children }: { children: string }) {
  return (
    <p role="status" className="lines-state">
      {children}
    </p>
  );
}

export function ErrorState({ error, onRetry }: { error: Error; onRetry: () => void }) {
  const notFound = error instanceof ApiError && error.status === 404;
  return (
    <div role="alert" className="lines-state lines-state-error">
      <p>
        {notFound
          ? 'Ligne introuvable : vérifiez son identifiant.'
          : `Impossible de charger les données : ${error.message}`}
      </p>
      {!notFound && (
        <button type="button" className="btn-retry" onClick={onRetry}>
          Réessayer
        </button>
      )}
    </div>
  );
}
