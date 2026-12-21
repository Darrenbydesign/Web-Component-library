import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build, preview } from 'vite';
import ts from 'typescript';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = path.join(root, 'output/package-consumer');
await mkdir(output, { recursive: true });
const consumer = await mkdtemp(path.join(output, 'app-'));
const pkg = JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8'));
assert(process.env.npm_execpath, 'Run this check through npm run test:package.');
const npm = (args, cwd = root) => execFileSync(process.execPath, [process.env.npm_execpath, ...args],
  { cwd, encoding: 'utf8', maxBuffer: 10 * 1024 * 1024 });
const write = (name, contents) => writeFile(path.join(consumer, name), contents);

// Verify either the actual prepack archive or the exact public registry version.
const published = process.argv.includes('--published');
let packageSource;
if (published) {
  packageSource = `${pkg.name}@${pkg.version}`;
} else if (process.argv.includes('--archive')) {
  packageSource = path.join(root, 'release', `${pkg.name}-${pkg.version}.tgz`);
} else {
  const [archive] = JSON.parse(npm(['pack', '--json', '--foreground-scripts=false', '--pack-destination', consumer]));
  packageSource = path.join(consumer, archive.filename);
}
await write('package.json', JSON.stringify({ name: 'lightwave-package-consumer', private: true, type: 'module' }));
npm(['install', packageSource, '--registry=https://registry.npmjs.org/', '--ignore-scripts', '--no-audit', '--no-fund', '--package-lock=false'], consumer);
const installed = JSON.parse(await readFile(path.join(consumer, 'node_modules', pkg.name, 'package.json'), 'utf8'));
assert.equal(installed.name, pkg.name);
assert.equal(installed.version, pkg.version);

await write('copy-icons.mjs', `
import { copyFile, mkdir } from 'node:fs/promises';
const destination = new URL('./public/lightwave-icons/', import.meta.url);
await mkdir(destination, { recursive: true });
for (const file of ['fa-solid.svg', 'fa-regular.svg', 'fa-brands.svg', 'LICENSE.txt']) {
  await copyFile(new URL(import.meta.resolve('${pkg.name}/icons/' + file)), new URL(file, destination));
}
`);
execFileSync(process.execPath, ['copy-icons.mjs'], { cwd: consumer });
await write('index.html', `<!doctype html>
<html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Lightwave package check</title>
<style>body{font-family:system-ui;padding:2rem}lw-button{--lw-comp-button-filled-container-background-default:rgb(36,86,62);--lw-comp-button-filled-label-color-default:white}</style>
</head><body>
<h1>Installed package check</h1>
<lw-button variant="filled" toggle>Save changes</lw-button>
<lw-icon name="check" label="Saved"></lw-icon>
<lw-icon name="calendar" icon-style="regular" label="Calendar"></lw-icon>
<lw-icon name="github" icon-style="brands" label="GitHub"></lw-icon>
<p id="status" role="status">Ready</p>
<button id="load-all">Load all components</button>
<script type="module" src="/main.ts"></script>
</body></html>`);
await write('main.ts', `
import '${pkg.name}/components/button/lw-button';
import '${pkg.name}/components/icon/lw-icon';
for (const icon of document.querySelectorAll('lw-icon')) {
  icon.spriteBasePath = import.meta.env.BASE_URL + 'lightwave-icons';
}
document.querySelector('lw-button')!.addEventListener('click', () => {
  document.querySelector('#status')!.textContent = 'Saved';
});
document.querySelector('#load-all')!.addEventListener('click', async () => {
  await import('${pkg.name}');
  document.documentElement.dataset.allLoaded = 'true';
});
document.documentElement.dataset.ready = 'true';
`);
const moduleExports = Object.entries(pkg.exports).filter(([, entry]) => typeof entry === 'object');
await write('types.ts', moduleExports.map(([specifier], index) =>
  `import * as entry${index} from '${pkg.name}${specifier === '.' ? '' : specifier.slice(1)}';\nvoid entry${index};`).join('\n'));
const program = ts.createProgram([path.join(consumer, 'types.ts')], {
  noEmit: true, strict: true, skipLibCheck: false, types: [],
  target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler
});
const diagnostics = ts.getPreEmitDiagnostics(program);
assert.equal(diagnostics.length, 0, ts.formatDiagnosticsWithColorAndContext(diagnostics, {
  getCanonicalFileName: (file) => file, getCurrentDirectory: () => consumer, getNewLine: () => '\n'
}));
await build({ root: consumer, configFile: false, base: '/package-check/', logLevel: 'warn', build: { outDir: 'dist' } });
for (const style of ['solid', 'regular', 'brands']) {
  const sprite = await readFile(path.join(consumer, 'dist/lightwave-icons', `fa-${style}.svg`), 'utf8');
  assert(sprite.includes('<symbol'), `Missing ${style} icon symbols in consumer build.`);
}
console.log(`${published ? 'Published registry version' : 'Installed archive'} verified: ${moduleExports.length} typed imports, production build, and three icon sprites at /package-check/.`);
console.log(`Consumer fixture: ${consumer}`);
const smoke = process.argv.includes('--smoke');
if (smoke || process.argv.includes('--serve')) {
  const server = await preview({ root: consumer, configFile: false, base: '/package-check/',
    preview: { host: '127.0.0.1', port: 4399, strictPort: true } });
  server.printUrls();
  if (smoke) {
    try {
      const { chromium, expect } = await import('@playwright/test');
      const browser = await chromium.launch();
      try {
        const page = await browser.newPage();
        await page.goto(server.resolvedUrls.local[0]);
        await page.waitForFunction(() => document.documentElement.dataset.ready === 'true');
        assert.equal(await page.evaluate(() => !!customElements.get('lw-dialog')), false);
        await expect(page.locator('lw-button')).toHaveCSS('background-color', 'rgb(36, 86, 62)');
        await page.waitForFunction(() => {
          const icons = [...document.querySelectorAll('lw-icon')];
          return icons.length === 3 && icons.every(icon => icon.shadowRoot?.querySelector('use')?.getBBox().width > 0);
        });
        await page.keyboard.press('Tab');
        await page.keyboard.press('Enter');
        await expect(page.getByRole('status')).toHaveText('Saved');
        await page.getByRole('button', { name: 'Load all components' }).click();
        await page.waitForFunction(() => document.documentElement.dataset.allLoaded === 'true');
        assert.ok(await page.evaluate(() => !!customElements.get('lw-dialog') && !!customElements.get('lw-table')));
        console.log('Chromium consumer checks passed.');
      } finally {
        await browser.close();
      }
    } finally {
      await server.close();
    }
  }
}
