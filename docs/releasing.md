# Releasing Lightwave Web Components

Use [Publish Lightwave](https://github.com/Darrenbydesign/Web-Component-library/actions/workflows/publish.yml) to publish a reviewed version from `main`. A merge alone never publishes. Preview versions go to `next` and stable versions go to `latest`.

## Prepare a release

1. Compare [merged changes](https://github.com/Darrenbydesign/Web-Component-library/pulls?q=is%3Apr+is%3Amerged) and verification records since the last release. Check `npm view lightwave-web-components dist-tags versions` and `git tag --list`. Pick an unused version.
2. Run `npm version <version> --no-git-tag-version`, `npm run site:api` and `npm run release:notes`. The last command creates `docs/releases/v<version>.md` from the [template](../.github/RELEASE_TEMPLATE.md) and refuses to overwrite an existing file.
3. Finish the [GitHub release notes](#github-release-notes). Update the roadmap, commit with a semantic message, and merge the reviewed release PR into `main`. Include the lockfile and generated site metadata.
4. Open **Actions → Publish Lightwave → Run workflow**. Select `main` and enter the exact package version without a leading `v`. For example, use `0.1.0-beta.1`. The workflow checks the branch, version, release notes and any existing tag before uploading.
5. Check the workflow summary, [npm package](https://www.npmjs.com/package/lightwave-web-components) and [GitHub release](https://github.com/Darrenbydesign/Web-Component-library/releases). Record the links, commit and integrity in the [verification report](../workflow/04_verification/CONTEXT.md).
6. Follow the link in the publish summary to the [website documentation workflow](https://github.com/Darrenbydesign/lightwave-website/actions/workflows/docs.yml). Choose **Run workflow** on `main` and enter the exact version without `v`. Review the draft PR and preview before merging. The website imports the API JSON and notes from this release tag.

## GitHub release notes

Start with the version, release date in Chicago and an exact install command. Confirm the date before dispatch. Explain what users will notice. Group enhancements, bug fixes, component updates and deprecations only where applicable. Include a migration path for changed APIs. Use Miscellaneous for setup details, browser limits and one brief sourced fact about light, waves or particles. End with GitHub issue and pull request links. See the [second beta](releases/v0.1.0-beta.1.md).

Manual tag pushes and blank GitHub releases still use the [notes workflow](../.github/workflows/release-notes.yml). It prefers versioned Markdown, falls back to GitHub’s generated notes, and preserves existing descriptions. The publish workflow calls the same writer directly after tagging.

## Validation and recovery

- For a local rehearsal run `npm ci`, `npx playwright install chromium firefox webkit`, `node --test scripts/check-release*.mjs`, `npm run test:all`, `npm run site:check`, `npm run site:build` and `npm run test:package -- --smoke`. The consumer check covers typed imports, production bundling, icon rendering, theme overrides, keyboard activation and full library registration.
- GitHub runs the tests and installs the exact archive produced by `npm pack`. Only the publishing job can request an npm identity. It publishes the tested archive with provenance and compares SHA-512 with the registry. The last job installs the published version, tags the verified commit and posts the notes.
- If npm accepted the upload but a later check failed, inspect the registry before retrying. Use **Re-run failed jobs** on the original run to reuse its archive. A matching version and integrity skip upload. A different archive or conflicting tag stops the release. Never move a published tag. Use `npm run test:package -- --published --smoke` to check the public package locally.
- The `npm-publish` GitHub environment allows only `main`. Its [npm trusted publisher](https://docs.npmjs.com/trusted-publishers/) must match `Darrenbydesign/Web-Component-library`, `publish.yml` and `npm-publish` with publish permission. No npm token belongs in GitHub. The older local token scripts do not create tags or GitHub releases.
