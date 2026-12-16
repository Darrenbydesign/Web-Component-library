import test from 'node:test';
import assert from 'node:assert/strict';
import { writeRelease } from './github-release-notes.mjs';

function fixture({ version = '1.0.0', notes, existing, current = existing } = {}) {
  const calls = [];
  const options = {
    pkg: { name: 'lightwave-web-components', version },
    tag: `v${version}`,
    event: 'push',
    readNotes: async path => {
      assert.equal(path, `docs/releases/v${version}.md`);
      return notes;
    },
    async api(path, method = 'GET', payload) {
      calls.push({ path, method, payload });
      if (path === `/releases/tags/v${version}`) return existing;
      if (path === '/releases/generate-notes') return { body: 'Merged fixes in #42' };
      if (method === 'GET') return current;
      return { html_url: 'release' };
    }
  };
  return { options, calls };
}

test('uses the checked-in notes for a beta and marks it as a prerelease', async () => {
  const { options, calls } = fixture({ version: '0.1.0-beta.0', notes: 'First preview\n' });
  await writeRelease(options);
  assert.equal(calls.length, 2);
  assert.deepEqual(calls[1], { path: '/releases', method: 'POST', payload: {
    tag_name: 'v0.1.0-beta.0', name: 'Lightwave Web Components v0.1.0-beta.0',
    prerelease: true, body: 'First preview'
  } });
});

test('generates GitHub changes and a pinned install command for a stable release', async () => {
  const { options, calls } = fixture();
  await writeRelease(options);
  assert.deepEqual(calls[1].payload, { tag_name: 'v1.0.0' });
  assert.match(calls[2].payload.body, /npm install lightwave-web-components@1\.0\.0/);
  assert.match(calls[2].payload.body, /Merged fixes in #42/);
  assert.equal(calls[2].payload.prerelease, false);
});

test('fills only the body on a published release with no notes', async () => {
  const { options, calls } = fixture({ existing: { id: 7, tag_name: 'v1.0.0', body: ' ' }, notes: 'Changes' });
  await writeRelease({ ...options, event: 'release' });
  assert.deepEqual(calls.at(-1), { path: '/releases/7', method: 'PATCH', payload: { body: 'Changes' } });
});

test('leaves drafts, existing notes and concurrent edits alone', async () => {
  for (const input of [
    { existing: { draft: true } },
    { existing: { body: 'Handwritten' } },
    { existing: { id: 7 }, current: { tag_name: 'v1.0.0', body: 'Added just now' } }
  ]) {
    const { options, calls } = fixture({ ...input, notes: 'New notes' });
    await writeRelease(options);
    assert.ok(calls.every(call => call.method === 'GET'));
  }
});

test('does not recreate a deleted release or publish unrelated and mismatched tags', async () => {
  const { options, calls } = fixture();
  await writeRelease({ ...options, event: 'release' });
  await writeRelease({ ...options, tag: 'vendor' });
  await assert.rejects(writeRelease({ ...options, tag: 'v2.0.0' }), /does not match/);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].method, 'GET');
});
