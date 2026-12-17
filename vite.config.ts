import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';

const packageJson = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));
const entries = Object.fromEntries(
  Object.values(packageJson.exports)
    .filter((entry): entry is { types: string } => typeof entry === 'object' && entry !== null && 'types' in entry)
    .map(({ types }) => {
      const modulePath = types.replace(/^\.\/dist\//, '').replace(/\.d\.ts$/, '');
      return [modulePath, `src/${modulePath}.ts`];
    })
);

export default defineConfig({
  // Trace snapshots contain HTML that would otherwise reload active test pages.
  server: { watch: { ignored: ['**/output/playwright/**'] } },
  build: {
    copyPublicDir: false,
    minify: false,
    lib: {
      entry: entries,
      formats: ['es']
    },
    rollupOptions: {
      external: [/^lit(?:\/|$)/],
      output: {
        preserveModules: true,
        preserveModulesRoot: 'src',
        entryFileNames: '[name].js'
      }
    }
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['test/setup.ts']
  }
});
