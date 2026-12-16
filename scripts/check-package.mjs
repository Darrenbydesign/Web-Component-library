import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const root = fileURLToPath(new URL('../', import.meta.url));
const pkg = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
assert(process.env.npm_execpath, 'Run this check through npm run check:package.');
// Ignore lifecycle scripts here: prepack itself invokes this check.
const [archive] = JSON.parse(execFileSync(process.execPath,
  [process.env.npm_execpath, 'pack', '--dry-run', '--ignore-scripts', '--json'],
  { cwd: root, encoding: 'utf8' }));
const packed = new Set(archive.files.map(({ path: file }) => file));
const requireFile = (file) => assert(packed.has(file.replace(/^\.\//, '')), `Missing package file: ${file}`);
for (const file of ['package.json', 'README.md', 'LICENSE', 'THIRD_PARTY_NOTICES.md']) requireFile(file);
for (const file of packed) {
  assert(['package.json', 'README.md', 'LICENSE', 'THIRD_PARTY_NOTICES.md'].includes(file)
    || (file.startsWith('dist/') && /(?:\.js|\.d\.ts|\.svg|\/LICENSE\.txt)$/.test(file)),
  `Unexpected package file: ${file}`);
}
const modules = Object.entries(pkg.exports).filter(([, entry]) => typeof entry === 'object');
assert.equal(new Set(modules.map(([, entry]) => entry.import)).size, modules.length,
  'Each component must have its own JavaScript entry point.');
for (const [, entry] of modules) {
  requireFile(entry.import);
  requireFile(entry.types);
}
for (const file of packed) {
  if (!file.endsWith('.js') && !file.endsWith('.d.ts')) continue;
  const source = await readFile(path.join(root, file), 'utf8');
  const syntax = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true);
  const imports = [];
  const visit = (node) => {
    if ((ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) && node.moduleSpecifier)
      imports.push(node.moduleSpecifier.text);
    if (ts.isImportTypeNode(node) && ts.isLiteralTypeNode(node.argument))
      imports.push(node.argument.literal.text);
    ts.forEachChild(node, visit);
  };
  visit(syntax);
  for (const specifier of imports) {
    if (specifier.startsWith('.')) {
      const target = path.posix.normalize(path.posix.join(path.posix.dirname(file), specifier));
      const candidates = file.endsWith('.d.ts')
        ? [target.replace(/\.js$/, '.d.ts'), `${target}.d.ts`, `${target}/index.d.ts`]
        : [target];
      assert(candidates.some((candidate) => packed.has(candidate)), `${file} has an unresolved import: ${specifier}`);
    } else {
      const dependency = specifier.startsWith('@') ? specifier.split('/').slice(0, 2).join('/') : specifier.split('/')[0];
      assert(pkg.dependencies?.[dependency] || pkg.peerDependencies?.[dependency], `${file} imports undeclared dependency ${dependency}`);
    }
  }
}
const iconDirectory = 'dist/components/icon/lw-icon/fontawesome-symbols';
requireFile(`${iconDirectory}/LICENSE.txt`);
for (const style of ['solid', 'regular', 'brands']) {
  const file = `${iconDirectory}/fa-${style}.svg`;
  requireFile(file);
  assert.equal(pkg.exports['./icons/*'].replace('*', `fa-${style}.svg`), `./${file}`);
  assert.deepEqual(await readFile(path.join(root, file)),
    await readFile(path.join(root, `src/components/icon/lw-icon/fontawesome-symbols/fa-${style}.svg`)),
    `Packaged ${style} sprite is stale.`);
}
console.log(`Package verified: ${modules.length} module exports, ${packed.size} files, ${archive.size} compressed bytes.`);
