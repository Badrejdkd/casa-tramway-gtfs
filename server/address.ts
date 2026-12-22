import { existsSync } from 'node:fs';
import { loadEnvFile } from 'node:process';

if (existsSync('.env')) loadEnvFile('.env');

/** Adresse de l'API, partagée par le serveur et le proxy de Vite pour qu'elles ne divergent pas. */
export const apiAddress = {
  // 127.0.0.1 plutôt que localhost, qui désigne parfois l'adresse IPv6 sous Windows.
  host: '127.0.0.1',
  port: Number(process.env.API_PORT ?? 3101),
};
