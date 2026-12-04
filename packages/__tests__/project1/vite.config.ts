import { resolve } from 'node:path';

import { defineProject } from 'vite-plus';

const libEntry = resolve(import.meta.dirname, '../../react-sync/src/index.ts');

export default defineProject({
  resolve: { tsconfigPaths: true, alias: { '@bemedev/react-sync': libEntry } },

  test: {
    name: 'project1',
    bail: 100,
    maxConcurrency: 100,
    environment: 'jsdom',
    env: { NODE_ENV: 'test', RTL_SKIP_AUTO_CLEANUP: 'true' },
    clearMocks: false,
    globals: true,
  },
});
