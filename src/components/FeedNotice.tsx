import { useFeedInfo } from '../api';

const formatDate = (date: string) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString('fr-FR', { dateStyle: 'full', timeZone: 'UTC' });

/** Rappelle que les données sont non officielles et, si besoin, que la date est simulée. */
export function FeedNotice() {
  const feed = useFeedInfo();
  return (
    <aside className="notice" aria-label="À propos des données">
      <p>Données communautaires, non officielles. Horaires théoriques.</p>
      {feed.status === 'success' && feed.data.simulated && (
        <p>
          Les horaires affichés sont ceux du {formatDate(feed.data.referenceDate)}, car le
          calendrier régulier s’arrête au {formatDate(feed.data.regularService.end)}.
        </p>
      )}
    </aside>
  );
}
