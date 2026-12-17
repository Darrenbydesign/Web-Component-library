# Releasing Lightwave Web Components

Package name: `lightwave-web-components`. Library license: MIT. The first release includes the currently exported component families; the roadmap tracks remaining readiness checks. This is a browser ES module package, with individual component entry points and a full-library entry point.

## Before a release

1. Review the changes and choose a new version. Update `package.json` and the lockfile together. The first preview, `0.1.0-beta.0`, is already published. Use `next` for subsequent previews and `latest` for stable releases.
2. From a clean source checkout, run `npm ci`, `npx playwright install chromium firefox webkit`, `npm test`, `npm run test:e2e`, `npm run site:check`, and `npm run test:package`. The package test runs `npm pack` with its build and archive checks, installs the resulting archive in `output/package-consumer`, type-checks every module export, and builds a separate Vite application under `/package-check/`.
3. Run `npm run test:package -- --serve` to inspect that consumer at `http://127.0.0.1:4399/package-check/`. Check keyboard activation, theme overrides, all three icon styles, and the full-library import. A button-only import should not register unrelated components. The package test fixture imports the button and icon initially, then imports the full library on request.
4. Review `npm pack --dry-run`. `prepack` rebuilds and verifies files and exports automatically. `prepublishOnly` runs unit, browser, and documentation checks before a direct `npm publish`. Do not bypass these checks for a release.
5. Update the roadmap and release notes with verified results, known limitations, and browser coverage. Use a semantic commit message such as `chore(release): prepare v0.1.0-beta.0` and push the matching version tag after verifying the npm release.

## Publish using the configured token

Preview releases of `lightwave-web-components` are public. `publishConfig` sets the registry to `https://registry.npmjs.org/` and defaults to `next`.

The release commands use `scripts/npm-publish.npmrc`, which contains only a reference to the `NPM_ACCESS_TOKEN` environment variable. The token itself stays outside the repository. This configuration is loaded only for release commands, so routine dependency installation does not need the token.

Open a new terminal after setting a Windows user environment variable. To load the existing user variable into an already-open PowerShell session without displaying it:

```powershell
$env:NPM_ACCESS_TOKEN = [Environment]::GetEnvironmentVariable('NPM_ACCESS_TOKEN', 'User')
```

First validate authentication and exercise the full publish lifecycle without uploading:

```sh
npm run publish:check
```

This runs `npm whoami`, unit and browser tests, documentation checks, the build, and archive validation. A dry run does not verify server-side publish permissions. The token needs write access for the package and must meet npm's two-factor authentication requirements; npm may request an authentication challenge during publication.

After reviewing the release changes, publish the preview:

```sh
npm run publish:preview
```

Verify the published version and install it in a consumer app:

```sh
npm view lightwave-web-components@next version dist-tags dist.integrity --prefer-online
npm install lightwave-web-components@next
```

For a later stable release, choose a new stable version, change `publishConfig.tag` to `latest`, repeat the checks, and publish explicitly with:

```sh
npm publish --userconfig=./scripts/npm-publish.npmrc --access public --tag latest
```

Publishing is a separate release action after local validation and review. `publish:check` never uploads; `publish:preview` does. Neither command changes versions or commits code.

## After publication

Compare the registry version, tags and integrity with the tested archive. If the new version is missing immediately after upload, wait and repeat the registry lookup before retrying publication. Both `latest` and `next` pointed to the first beta.

Run `npm run test:package -- --published --serve` to install the exact version from `package.json` in a fresh consumer app. Repeat the browser checks from step 3 and compare the installed README with the release copy. Record the results, browser coverage and any breaking changes in the release notes.

## GitHub release notes

After verifying the npm package, push a version tag on the commit you published. Use the exact version in `package.json` with a leading `v`. For example, for a future `0.1.0-beta.1` release, run the following from the release commit.

```sh
git tag -a v0.1.0-beta.1 -m "Lightwave Web Components v0.1.0-beta.1"
git push origin refs/tags/v0.1.0-beta.1
```

[GitHub Actions](../.github/workflows/release-notes.yml) creates the [GitHub release](https://github.com/Darrenbydesign/Web-Component-library/releases) and marks versions with a prerelease suffix as previews. Publishing a matching release through GitHub with an empty description also triggers the workflow. The repository is private, so only people with access can read these notes on GitHub.

- For a curated description, commit `docs/releases/v<version>.md` before tagging. See the [first beta](releases/v0.1.0-beta.0.md).
- Otherwise, the workflow combines the exact npm install command with GitHub’s generated release notes.
- Existing notes are preserved. To correct them, edit the GitHub release directly. If the workflow fails, inspect the run before retrying it. Do not republish to npm.
- The workflow uses the repository token. Publishing to npm alone does not start it. Run `node --test scripts/check-release-notes.mjs` to check its behavior locally.

References: [npm publishing](https://docs.npmjs.com/cli/v11/commands/npm-publish/), [npm lifecycle scripts](https://docs.npmjs.com/cli/v11/using-npm/scripts/), [Lit package guidance](https://lit.dev/docs/tools/publishing/).
