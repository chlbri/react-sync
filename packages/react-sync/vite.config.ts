import { defineConfig as pack } from '@bemedev/dev-utils/pack';
import { defineConfig } from 'vite-plus';

export default defineConfig({
  pack: pack.bemedev({ sourcemap: true }),
  test: { clearMocks: false, passWithNoTests: true },

  run: {
    tasks: {
      pack: {
        command: 'vp pack',

        cache: {
          input: ['src/**', 'package.json', 'tsconfig.json', '!**/*.gen.ts'],
          output: ['lib/**'],
        },
      },
    },
  },
});
