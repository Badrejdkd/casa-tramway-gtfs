import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';
import { apiAddress } from './server/address';

export default defineConfig({
  plugins: [react()],
  server: { proxy: { '/api': `http://${apiAddress.host}:${apiAddress.port}` } },
  test: { setupFiles: ['src/test/setup.ts'] },
});
