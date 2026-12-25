/**
 * Compiles the package for npm into `dist/`. Every source module stays a module of its own, so an
 * application's bundler takes only the ones behind what it imports.
 */
import { globSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import vue from '@vitejs/plugin-vue';
import { defineConfig } from 'vite';

import { packageStyles } from './scripts/styles.ts';

const src = fileURLToPath(new URL('src', import.meta.url));

export default defineConfig({
  logLevel: 'warn',
  plugins: [vue(), packageStyles()],
  build: {
    minify: false,
    target: 'es2022',
    lib: {
      entry: globSync(['index.ts', 'themes/index.ts', '{components,brand,easter-eggs}/*/index.ts'], { cwd: src }).map(
        (file) => `${src}/${file}`,
      ),
      formats: ['es'],
      cssFileName: 'styles/scoped',
    },
    rollupOptions: {
      /**
       * Dependencies stay imports, for the application to install once.
       */
      external: (id) => !id.startsWith('.') && !id.startsWith('/') && !id.startsWith('\0'),
      output: {
        preserveModules: true,
        preserveModulesRoot: src,
        entryFileNames: '[name].js',
      },
    },
  },
});
