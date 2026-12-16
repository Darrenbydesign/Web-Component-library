import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(dirname, '..');
const sourceRoot = path.join(projectRoot, 'src/assets/fontawesome-free-7.2.0-desktop/svgs');
const outputRoot = path.join(projectRoot, 'src/components/icon/lw-icon/fontawesome-symbols');

const iconStyles = ['solid', 'regular', 'brands'];

const getAttribute = (source, attribute) => {
  const match = source.match(new RegExp(`${attribute}="([^"]+)"`));
  return match?.[1];
};

const getSvgBody = (source) =>
  source
    .replace(/<svg[^>]*>/, '')
    .replace('</svg>', '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .trim();

const toSymbol = async (style, fileName) => {
  const source = await readFile(path.join(sourceRoot, style, fileName), 'utf8');
  const id = path.basename(fileName, '.svg');
  const viewBox = getAttribute(source, 'viewBox');
  const body = getSvgBody(source);

  if (!viewBox || !body) {
    throw new Error(`Could not read icon data for ${style}/${fileName}`);
  }

  return `  <symbol id="${id}" viewBox="${viewBox}">${body}</symbol>`;
};

await mkdir(outputRoot, { recursive: true });

for (const style of iconStyles) {
  const files = (await readdir(path.join(sourceRoot, style)))
    .filter((fileName) => fileName.endsWith('.svg'))
    .sort((first, second) => first.localeCompare(second));

  const symbols = await Promise.all(files.map((fileName) => toSymbol(style, fileName)));
  const output = [
    '<svg xmlns="http://www.w3.org/2000/svg">',
    '<defs>',
    ...symbols,
    '</defs>',
    '</svg>',
    ''
  ].join('\n');

  await writeFile(path.join(outputRoot, `fa-${style}.svg`), output);
  console.log(`Generated ${symbols.length} ${style} symbols`);
}
