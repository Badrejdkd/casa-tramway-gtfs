import { readFile, writeFile } from 'node:fs/promises';
import { buildModel } from './import';
import { checkQuality, toMarkdown } from './quality';
import { readGtfsZip } from './readZip';

const SOURCE =
  'https://raw.githubusercontent.com/SpaghettDev/CasaTransport-GTFS/master/gtfs-tramway/gtfs-tramway.zip';
const ZIP_FILE = 'data/raw/gtfs-tramway.zip';

// L'archive est versionnée pour que l'import donne le même résultat chez tout le monde.
if (process.argv.includes('--download')) {
  const response = await fetch(SOURCE);
  if (!response.ok) throw new Error(`Téléchargement impossible : HTTP ${response.status}`);
  await writeFile(ZIP_FILE, new Uint8Array(await response.arrayBuffer()));
}

const tables = readGtfsZip(await readFile(ZIP_FILE));
const model = buildModel(tables, SOURCE);
await writeFile('data/gtfs.json', JSON.stringify(model));
await writeFile('docs/qualite-donnees.md', toMarkdown(checkQuality(tables, model), SOURCE));
process.stdout.write(
  `Import GTFS : ${model.routes.length} lignes, ${model.stops.length} arrêts, ${model.trips.length} trajets.\n`,
);
