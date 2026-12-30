import { useState } from 'react';
import { useFeedInfo, type RouteDirection } from '../../api';
import { defaultServiceId, listServiceIds } from './lineStats';

/** Type de jour affiché : celui de la date de référence, jusqu'au choix de l'utilisateur. */
export function useServiceChoice(directions: RouteDirection[]) {
  const feed = useFeedInfo();
  const [chosen, setChosen] = useState<string | null>(null);
  const serviceIds = listServiceIds(directions);
  const referenceDate = feed.status === 'success' ? feed.data.referenceDate : null;
  const serviceId =
    chosen !== null && serviceIds.includes(chosen)
      ? chosen
      : defaultServiceId(serviceIds, referenceDate);
  return { serviceIds, serviceId, setServiceId: setChosen };
}
