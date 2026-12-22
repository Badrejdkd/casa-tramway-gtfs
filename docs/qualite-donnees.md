# Qualité des données GTFS

> Fichier généré par `npm run gtfs:import`. Ne pas modifier à la main.
> Source : https://raw.githubusercontent.com/SpaghettDev/CasaTransport-GTFS/master/gtfs-tramway/gtfs-tramway.zip

## Volumes

| Fichier | Lignes |
| --- | --- |
| `routes.txt` | 6 |
| `stops.txt` | 154 |
| `trips.txt` | 36 |
| `stop_times.txt` | 906 |
| `calendar.txt` | 3 |
| `calendar_dates.txt` | 204 |
| `frequencies.txt` | 231 |
| `shapes.txt` | 4333 |

## Contrôles

| Contrôle | Résultat |
| --- | --- |
| Arrêts orphelins (desservis par aucun trajet) | aucun |
| Noms d'arrêt en double | Omar El Khayam Terminus, Ouled Azzouz Terminus, Oulmes Terminus, Salmia 2 Terminus |
| Arrêts d'arrivée seulement (aucun départ possible) | Omar El Khayam Terminus (111), Ouled Azzouz Terminus (135), Oulmes Terminus (143), Salmia 2 Terminus (120) |
| Trajets sans fréquence | aucun |
| Trous ou chevauchements dans les fréquences | aucun |
| Horaires bruts >= 24:00:00 dans `stop_times.txt` | 0 |
| Trajets dont la dernière rame arrive après minuit | 7 sur 36 |
| Trajets à temps inter-arrêts tous identiques | 36 sur 36 |

## Calendrier

- Service régulier (`calendar.txt`) : du 2026-05-31 au 2026-06-30.
- Dernière exception (`calendar_dates.txt`) : 2026-12-27.
- Jours sans aucun service : 268 sur 361. Hors de la période régulière, seules les dates ajoutées par `calendar_dates.txt` circulent.

## Dernières arrivées après minuit

| Trajet | Heure GTFS |
| --- | --- |
| T1_0_WEEKDAY | 24:09:00 |
| T1_1_WEEKDAY | 24:15:00 |
| T1_0_SATURDAY | 24:09:00 |
| T1_1_SATURDAY | 24:09:00 |
| T1_0_SUNDAY_HOLIDAY | 24:09:00 |
| T1_1_SUNDAY_HOLIDAY | 24:14:00 |
| T2_1_SATURDAY | 24:03:00 |
