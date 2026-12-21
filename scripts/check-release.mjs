import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkVersion, verifyArchive } from './release.mjs';

function release(version) {
  const pkg = { name: 'lightwave-web-components', version };
  const notes = `**Version** ${version}\n**Date released** 2026-12-20\nnpm install ${pkg.name}@${version}\n## How to contribute`;
  return [pkg, version, notes];
}

test('prereleases go to next and stable releases go to latest', () => {
  assert.equal(checkVersion(...release('0.1.0-beta.1')), 'next');
  assert.equal(checkVersion(...release('0.1.0')), 'latest');
});

test('rejects mismatched versions, unrelated tags and unfinished notes', () => {
  const [pkg, version, notes] = release('1.0.0');
  assert.throws(() => checkVersion(pkg, '1.0.1', notes));
  assert.throws(() => checkVersion(...release('v1.0.0')));
  assert.throws(() => checkVersion(pkg, version, notes + '{{draft}}'));
  assert.throws(() => checkVersion(pkg, version, notes.replace('1.0.0', '0.9.0')));
});

test('only an unpublished version can upload and retries must match the npm archive', () => {
  assert.equal(verifyArchive(null, 'expected'), false);
  const record = { dist: { integrity: 'expected' } };
  assert.equal(verifyArchive(record, 'expected'), true);
  assert.throws(() => verifyArchive(record, 'different'));
});
