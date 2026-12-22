import { parse } from 'csv-parse/sync';
import { strFromU8, unzipSync } from 'fflate';

export type Row = Record<string, string>;

export const GTFS_FILES = [
  'routes',
  'stops',
  'trips',
  'stop_times',
  'calendar',
  'calendar_dates',
  'frequencies',
  'shapes',
] as const;
export type GtfsFile = (typeof GTFS_FILES)[number];
export type GtfsTables = Record<GtfsFile, Row[]>;

export function readGtfsZip(zip: Uint8Array): GtfsTables {
  const files = unzipSync(zip);
  const readTable = (name: GtfsFile): Row[] => {
    const content = files[`${name}.txt`];
    if (!content) throw new Error(`Fichier absent de l'archive : ${name}.txt`);
    return parse(strFromU8(content), {
      columns: true,
      bom: true,
      skip_empty_lines: true,
      trim: true,
    });
  };
  return Object.fromEntries(GTFS_FILES.map((name) => [name, readTable(name)])) as GtfsTables;
}
