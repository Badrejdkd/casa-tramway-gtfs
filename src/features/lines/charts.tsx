import type { ReactNode } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { RouteStop } from '../../api';
import {
  formatDuration,
  formatHour,
  formatServiceTime,
  type HourlyFrequency,
  type ServiceSpan,
} from './lineStats';

/** Une couleur fixe par sens ; route_color manque parfois de contraste sur fond blanc. */
const DIRECTION_COLORS = ['#0284c7', '#b45309'];
const AXIS = { stroke: '#64748b', fontSize: 12, tickLine: false } as const;
const GRID_COLOR = '#dce4ee';

const legendText = (name: unknown) => <span className="lines-legend">{String(name)}</span>;

interface FigureProps {
  title: string;
  headers: string[];
  rows: { key: string | number; cells: (string | number)[] }[];
  height?: number;
  note?: string;
  children: ReactNode;
}

/** Graphique et ses données en tableau, pour les lecteurs d'écran et la lecture précise. */
function ChartFigure({ title, headers, rows, height = 280, note, children }: FigureProps) {
  return (
    <section className="lines-panel" aria-label={title}>
      <h2 className="lines-subtitle">{title}</h2>
      {note && <p className="lines-note">{note}</p>}
      <div aria-hidden="true">
        <ResponsiveContainer width="100%" height={height}>
          {children}
        </ResponsiveContainer>
      </div>
      <details className="lines-data">
        <summary>Voir les données</summary>
        <div className="lines-scroll">
          <table className="lines-table">
            <caption>{title}</caption>
            <thead>
              <tr>
                {headers.map((header) => (
                  <th key={header} scope="col">
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map(({ key, cells: [first, ...others] }) => (
                <tr key={key}>
                  <th scope="row">{first}</th>
                  {others.map((cell, index) => (
                    <td key={headers[index + 1]}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </section>
  );
}

interface FrequencyChartProps {
  data: HourlyFrequency[];
  /** Destination de chaque sens, dans l'ordre de `counts`. */
  headsigns: string[];
}

export function FrequencyChart({ data, headsigns }: FrequencyChartProps) {
  return (
    <ChartFigure
      title="Départs du terminus par heure"
      headers={['Heure', ...headsigns.map((name) => `Vers ${name}`)]}
      rows={data.map(({ hour, counts }) => ({ key: hour, cells: [formatHour(hour), ...counts] }))}
    >
      <BarChart data={data} barGap={2} accessibilityLayer={false}>
        <CartesianGrid stroke={GRID_COLOR} vertical={false} />
        <XAxis dataKey="hour" tickFormatter={formatHour} {...AXIS} />
        <YAxis allowDecimals={false} width={32} axisLine={false} {...AXIS} />
        <Tooltip labelFormatter={(hour) => formatHour(Number(hour))} />
        <Legend formatter={legendText} />
        {headsigns.map((name, index) => (
          <Bar
            key={name}
            name={`Vers ${name}`}
            dataKey={(row: HourlyFrequency) => row.counts[index]}
            fill={DIRECTION_COLORS[index]}
            radius={[4, 4, 0, 0]}
            maxBarSize={18}
          />
        ))}
      </BarChart>
    </ChartFigure>
  );
}

export interface SpanRow {
  /** Type de jour. */
  label: string;
  /** Une amplitude par sens, null si aucun service. */
  spans: (ServiceSpan | null)[];
}

const HOUR = 3600;

export function SpanChart({ data, headsigns }: { data: SpanRow[]; headsigns: string[] }) {
  const spans = data.flatMap((row) => row.spans).filter((span) => span !== null);
  if (spans.length === 0) return null;
  // Graduations toutes les 4 heures, autour des horaires réels.
  const min = Math.floor(Math.min(...spans.map((s) => s.firstDeparture)) / (4 * HOUR)) * 4;
  const max = Math.ceil(Math.max(...spans.map((s) => s.lastArrival)) / (4 * HOUR)) * 4;
  const ticks = Array.from({ length: (max - min) / 4 + 1 }, (_, i) => (min + i * 4) * HOUR);

  return (
    <ChartFigure
      title="Amplitude du service par type de jour"
      headers={['Jour et sens', 'Premier départ', 'Dernière arrivée', 'Amplitude']}
      rows={data.flatMap((row) =>
        row.spans.map((span, index) => ({
          key: `${row.label}-${index}`,
          cells: [
            `${row.label}, vers ${headsigns[index]}`,
            span ? formatServiceTime(span.firstDeparture) : '—',
            span ? formatServiceTime(span.lastArrival) : '—',
            span ? formatDuration(span.amplitude) : '—',
          ],
        })),
      )}
    >
      <BarChart data={data} layout="vertical" barGap={2} accessibilityLayer={false}>
        <CartesianGrid stroke={GRID_COLOR} horizontal={false} />
        <XAxis
          type="number"
          domain={[min * HOUR, max * HOUR]}
          ticks={ticks}
          tickFormatter={(seconds: number) => formatHour(seconds / HOUR)}
          {...AXIS}
        />
        <YAxis type="category" dataKey="label" width={90} axisLine={false} {...AXIS} />
        <Tooltip
          formatter={(range) =>
            Array.isArray(range)
              ? range.map((seconds) => formatServiceTime(Number(seconds))).join(' à ')
              : '—'
          }
        />
        <Legend formatter={legendText} />
        {headsigns.map((name, index) => (
          <Bar
            key={name}
            name={`Vers ${name}`}
            dataKey={(row: SpanRow) => {
              const span = row.spans[index];
              return span ? [span.firstDeparture, span.lastArrival] : null;
            }}
            fill={DIRECTION_COLORS[index]}
            radius={4}
            maxBarSize={18}
          />
        ))}
      </BarChart>
    </ChartFigure>
  );
}

interface TravelTimeChartProps {
  stops: RouteStop[];
  headsign: string;
  colorIndex: number;
  note?: string;
}

export function TravelTimeChart({ stops, headsign, colorIndex, note }: TravelTimeChartProps) {
  return (
    <ChartFigure
      title={`Temps de parcours vers ${headsign}`}
      note={note}
      headers={['Arrêt', 'Temps depuis le départ']}
      rows={stops.map((stop) => ({
        key: stop.sequence,
        cells: [stop.name, formatDuration(stop.offsetSeconds)],
      }))}
    >
      <LineChart data={stops} accessibilityLayer={false}>
        <CartesianGrid stroke={GRID_COLOR} vertical={false} />
        <XAxis dataKey="sequence" {...AXIS} />
        <YAxis
          dataKey="offsetSeconds"
          tickFormatter={(seconds: number) => `${Math.round(seconds / 60)}`}
          unit=" min"
          width={56}
          axisLine={false}
          {...AXIS}
        />
        <Tooltip
          labelFormatter={(sequence) =>
            stops.find((stop) => stop.sequence === Number(sequence))?.name ?? ''
          }
          formatter={(seconds) => formatDuration(Number(seconds))}
        />
        <Line
          name="Depuis le départ"
          dataKey="offsetSeconds"
          stroke={DIRECTION_COLORS[colorIndex]}
          strokeWidth={2}
          dot={false}
          activeDot={{ r: 5 }}
        />
      </LineChart>
    </ChartFigure>
  );
}
