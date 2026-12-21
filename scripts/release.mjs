import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { setTimeout as wait } from 'node:timers/promises';

export function checkVersion(pkg, version, notes) {
  assert.equal(pkg.name, 'lightwave-web-components');
  assert.match(version, /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/);
  assert.equal(pkg.version, version, 'Dispatch the version committed to main');
  assert.ok(notes.includes(`**Version** ${version}\n`));
  assert.match(notes, /^\*\*Date released\*\* \d{4}-\d{2}-\d{2}$/m);
  assert.ok(notes.includes(`npm install ${pkg.name}@${version}\n`));
  assert.ok(notes.includes('## How to contribute'));
  assert.doesNotMatch(notes, /{{|}}/, 'Finish the template and remove unused sections');
  return version.includes('-') ? 'next' : 'latest';
}

export function verifyArchive(record, integrity) {
  if (!record) return false;
  assert.equal(record.dist.integrity, integrity, 'npm already has a different archive for this version');
  return true;
}

async function registry(pkg) {
  const response = await fetch(`https://registry.npmjs.org/${pkg.name}/${pkg.version}`, {
    signal: AbortSignal.timeout(15000), headers: { 'cache-control': 'no-cache' }
  });
  if (response.status === 404) return null;
  assert.ok(response.ok, `Registry lookup failed with ${response.status}`);
  const record = await response.json();
  assert.equal(record.version, pkg.version);
  assert.equal(record.name, pkg.name);
  return record;
}

async function run(mode) {
  const pkg = JSON.parse(await readFile('package.json', 'utf8'));
  const file = `docs/releases/v${pkg.version}.md`;
  if (mode === 'notes') {
    const template = await readFile('.github/RELEASE_TEMPLATE.md', 'utf8');
    const date = new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Chicago' });
    await writeFile(file, template.replaceAll('{{version}}', pkg.version).replace('{{date}}', date), { flag: 'wx' });
    console.log(`Edit ${file} and remove unused sections.`);
    return;
  }
  const notes = (await readFile(file, 'utf8')).replaceAll('\r\n', '\n');
  const channel = checkVersion(pkg, process.env.VERSION, notes);
  if (mode === 'check') return;
  // npm parses an unprefixed directory/file pair as a GitHub repository.
  const archive = `./release/${pkg.name}-${pkg.version}.tgz`;
  const args = ['publish', archive, '--access=public', '--tag', channel, '--registry=https://registry.npmjs.org/'];
  if (mode === 'dry-run') {
    execFileSync(process.execPath, [process.env.npm_execpath, ...args, '--dry-run'], { stdio: 'inherit' });
    return;
  }
  assert.equal(mode, 'publish');
  assert.equal(process.env.GITHUB_EVENT_NAME, 'workflow_dispatch');
  assert.equal(process.env.GITHUB_REF, 'refs/heads/main');
  const integrity = 'sha512-' + createHash('sha512').update(await readFile(archive)).digest('base64');
  if (!verifyArchive(await registry(pkg), integrity)) {
    execFileSync('npm', [...args, '--provenance'], { stdio: 'inherit' });
    for (let attempt = 0; attempt < 30; attempt++) {
      await wait(10000);
      if (verifyArchive(await registry(pkg), integrity)) break;
      if (attempt === 29) throw new Error('Publication still pending. Check npm before retrying.');
    }
  }
  console.log(`Verified ${pkg.name}@${pkg.version} ${integrity}`);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) await run(process.argv[2]);
