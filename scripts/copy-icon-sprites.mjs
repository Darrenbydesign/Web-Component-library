import { cp, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(dirname, '..');
const sourceRoot = path.join(projectRoot, 'src/components/icon/lw-icon/fontawesome-symbols');
const outputRoot = path.join(projectRoot, 'dist/fontawesome-symbols');

await mkdir(outputRoot, { recursive: true });
await cp(sourceRoot, outputRoot, { recursive: true });

console.log('Copied Font Awesome symbol sprites to dist/fontawesome-symbols');
