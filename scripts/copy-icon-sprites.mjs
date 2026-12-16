import { copyFile, cp, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(dirname, '..');
const sourceRoot = path.join(projectRoot, 'src/components/icon/lw-icon/fontawesome-symbols');
const outputRoot = path.join(projectRoot, 'dist/components/icon/lw-icon/fontawesome-symbols');

await mkdir(outputRoot, { recursive: true });
await cp(sourceRoot, outputRoot, { recursive: true });

console.log('Copied Font Awesome symbol sprites to dist/components/icon/lw-icon/fontawesome-symbols');

await copyFile(path.join(projectRoot, 'src/assets/fontawesome-free-7.2.0-desktop/LICENSE.txt'), path.join(outputRoot, 'LICENSE.txt'));
