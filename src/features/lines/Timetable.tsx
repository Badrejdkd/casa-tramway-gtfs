import { formatHour, type TimetableRow } from './lineStats';

interface Props {
  caption: string;
  rows: TimetableRow[];
}

/** Grille horaire : une ligne par heure, les minutes de passage en face. */
export function Timetable({ caption, rows }: Props) {
  if (rows.length === 0) return <p className="lines-state">Aucun départ prévu ce jour-là.</p>;
  return (
    <table className="lines-table lines-timetable">
      <caption>{caption}</caption>
      <thead>
        <tr>
          <th scope="col">Heure</th>
          <th scope="col">Minutes</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(({ hour, minutes }) => (
          <tr key={hour}>
            <th scope="row">{formatHour(hour)}</th>
            <td>{minutes.map((minute) => String(minute).padStart(2, '0')).join(' ')}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
