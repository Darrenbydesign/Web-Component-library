import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

export async function writeRelease({ tag, pkg, api, readNotes, event }) {
  if (!/^v\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/.test(tag)) return 'Skipped non-version tag';
  if (tag !== `v${pkg.version}` || pkg.name !== 'lightwave-web-components') {
    throw new Error(`${tag} does not match ${pkg.name}@${pkg.version}`);
  }

  const existing = await api(`/releases/tags/${tag}`);
  if (existing?.draft || existing?.body?.trim()) return 'Preserved existing release';
  if (!existing && event === 'release') return 'Release no longer published';

  let body = (await readNotes(`docs/releases/${tag}.md`))?.trim();
  if (!body) {
    const generated = await api('/releases/generate-notes', 'POST', { tag_name: tag });
    body = [
      `Install [${pkg.name}@${pkg.version}](https://www.npmjs.com/package/${pkg.name}/v/${pkg.version})`,
      ['```sh', `npm install ${pkg.name}@${pkg.version}`, '```'].join('\n'),
      generated.body.trim()
    ].join('\n\n');
  }

  if (existing) {
    // Recheck before editing so a maintainer can add notes while generation runs.
    const current = await api(`/releases/${existing.id}`);
    if (current.draft || current.body?.trim() || current.tag_name !== tag) return 'Preserved existing release';
    return (await api(`/releases/${existing.id}`, 'PATCH', { body })).html_url;
  }

  return (await api('/releases', 'POST', {
    tag_name: tag, name: `Lightwave Web Components ${tag}`, body,
    prerelease: pkg.version.includes('-')
  })).html_url;
}

async function github(path, method = 'GET', data) {
  const { GITHUB_API_URL, GITHUB_REPOSITORY, GH_TOKEN } = process.env;
  const response = await fetch(`${GITHUB_API_URL}/repos/${GITHUB_REPOSITORY}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${GH_TOKEN}`,
      Accept: 'application/vnd.github+json',
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(data)
  });
  if (response.status === 404 && path.startsWith('/releases/tags/')) return null;
  if (!response.ok) throw new Error(`GitHub ${method} ${path} returned ${response.status}: ${(await response.json()).message}`);
  return response.json();
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const result = await writeRelease({
    tag: process.env.GITHUB_REF_NAME,
    event: process.env.GITHUB_EVENT_NAME,
    pkg: JSON.parse(await readFile('package.json', 'utf8')),
    api: github,
    async readNotes(file) {
      try {
        return await readFile(file, 'utf8');
      } catch (error) {
        if (error.code !== 'ENOENT') throw error;
      }
    }
  });
  console.log(result);
}
