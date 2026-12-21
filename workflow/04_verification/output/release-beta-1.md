---
status: awaiting publication
---
# release-beta-1

[Implementation record](../../03_implementation/output/release-beta-1.md) · [Release notes](../../../docs/releases/v0.1.0-beta.1.md)

## Acceptance criteria and evidence

The second beta carries the keyboard, DOM move and browser fixes in #12 and #13. The release workflow requires a manual run on main with a matching version, checks the exact archive and tags only after verifying the npm installation. The release scaffold includes the date, version, optional change categories, a fact with its source and GitHub contribution links. No deprecations were documented for this release.

## Commands and results

- Clean install, 58 unit tests, 273 Playwright tests across Chromium, Firefox and WebKit, 13 documentation checks and the showcase build passed locally.
- Eight release tests passed. The template created a versioned file and refused to overwrite it.
- `npm pack` built a 172-file archive. `npm run test:package -- --archive --smoke` passed all 51 typed imports, production bundling, three sprites and Chromium interaction checks.

## Skipped checks and risks

No new visual design. Playwright WebKit does not certify Safari or iOS devices.

## Verdict and user acceptance

Local checks passed. The maintainer requested a manual GitHub Actions release from main. Final user review is pending.

## Next action

Verify the registry integrity, Git tag and GitHub release after the run.
