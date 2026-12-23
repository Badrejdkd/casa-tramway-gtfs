import { useFeedInfo } from '../api';

const formatDate = (date: string) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString('fr-FR', { dateStyle: 'long', timeZone: 'UTC' });

/** Rappelle discrètement que les données sont non officielles et, si besoin, que la date est simulée. */
export function FeedNotice() {
  const feed = useFeedInfo();
  return (
    <aside className="feed-notice-bar" aria-label="À propos des données">
      <div className="container feed-notice-inner">
        <p className="feed-notice-item">
          <span className="feed-notice-dot" aria-hidden="true" />
          <span>Données communautaires, non officielles · Horaires théoriques</span>
        </p>

        {feed.status === 'success' && feed.data.simulated && (
          <p className="feed-notice-item feed-notice-sim">
            Calendrier expiré (fin le {formatDate(feed.data.regularService.end)}) : horaires
            affichés pour le {formatDate(feed.data.referenceDate)}.
          </p>
        )}
      </div>
    </aside>
  );
}
