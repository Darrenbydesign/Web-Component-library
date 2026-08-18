import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    lib: {
      entry: 'src/index.ts',
      name: 'LwComponents',
      fileName: 'lw-components',
      formats: ['es', 'umd']
    },
    rollupOptions: {
      external: [/^lit/],
      output: {
        globals: {
          lit: 'lit',
          'lit/decorators.js': 'litDecorators',
          'lit/directives/if-defined.js': 'litDirectivesIfDefined',
          'lit/directives/unsafe-html.js': 'litDirectivesUnsafeHtml',
          'lit/directives/class-map.js': 'litDirectivesClassMap'
        }
      }
    }
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['test/setup.ts']
  }
});
