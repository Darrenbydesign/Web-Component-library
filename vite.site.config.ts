import { defineConfig } from 'vite';
import { resolve } from 'node:path';

export default defineConfig({
  root: 'website',
  base: './',
  publicDir: resolve(__dirname, 'public'),
  server: { host: '127.0.0.1', port: 4321, strictPort: true, fs: { allow: [__dirname] } },
  preview: { host: '127.0.0.1', port: 4322, strictPort: true },
  build: { outDir: '../dist-site', emptyOutDir: true },
  plugins: [{
    name: 'library-api-refresh',
    async handleHotUpdate({ file, server }) {
      if (!file.includes('/src/components/') && !file.includes('\\src\\components\\')) return;
      const { execFileSync } = await import('node:child_process');
      execFileSync(process.execPath, ['scripts/generate-site-api.mjs'], { cwd: __dirname });
      server.ws.send({ type: 'full-reload' });
    }
  }]
});
