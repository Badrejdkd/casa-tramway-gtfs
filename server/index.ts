import { readFile } from 'node:fs/promises';
import { apiAddress } from './address';
import { createApp } from './app';
import type { GtfsModel } from './gtfs/model';
import { isIsoDate } from './gtfs/time';

const { host, port } = apiAddress;
const referenceDate = process.env.GTFS_REFERENCE_DATE;
if (referenceDate && !isIsoDate(referenceDate)) {
  throw new Error('GTFS_REFERENCE_DATE doit être au format AAAA-MM-JJ');
}

const model = JSON.parse(await readFile('data/gtfs.json', 'utf8')) as GtfsModel;
createApp(model, { referenceDate }).listen(port, host, (error?: Error) => {
  // Express 5 appelle aussi cette fonction en cas d'échec, par exemple si le port est occupé.
  if (error) {
    process.stderr.write(
      `\nL'API n'a pas démarré sur le port ${port} : ${error.message}\n` +
        `Fermez le programme qui utilise ce port, ou changez API_PORT dans le fichier .env.\n\n`,
    );
    process.exit(1);
  }
  process.stdout.write(`API prête sur http://${host}:${port}/api\n`);
});
