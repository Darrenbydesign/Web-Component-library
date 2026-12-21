---
status: verified
---
# release-beta-1

[Implementation record](../../03_implementation/output/release-beta-1.md) · [Release notes](../../../docs/releases/v0.1.0-beta.1.md)

## Acceptance criteria and evidence

The second beta carries the keyboard, DOM move and browser fixes in #12 and #13. The release workflow requires a manual run on main with a matching version, checks the exact archive and tags only after verifying the npm installation. The release scaffold includes the date, version, optional change categories, a fact with its source and GitHub contribution links. No deprecations were documented for this release.

## Commands and results

- Clean install, 58 unit tests, 273 Playwright tests across Chromium, Firefox and WebKit, 13 documentation checks and the showcase build passed locally.
- Eight release tests passed. The template created a versioned file and refused to overwrite it.
- `npm pack` built a 172-file archive. `npm run test:package -- --archive --smoke` passed all 51 typed imports, production bundling, three sprites and Chromium interaction checks.

## Published release

Published on 2026-12-20 in Chicago. [Publish Lightwave](https://github.com/Darrenbydesign/Web-Component-library/actions/runs/50733729656) passed all three jobs, including 273 browser tests on Linux. The workflow signed [npm provenance](https://search.sigstore.dev/?logIndex=4522894122) and matched the registry archive to the tested package.

- [npm 0.1.0-beta.1](https://www.npmjs.com/package/lightwave-web-components/v/0.1.0-beta.1) resolved through `next`. At verification, `latest` remained on `0.1.0-beta.0`.
- SHA-512 integrity was `sha512-M4HX6aqwFP4k0/31c5puynQR012oRMgFPTXvxRStRcK58jPR2DcqHvNJ5hqrX9SUD4c5lsinojsdEtGb1UZYtg==`.
- [GitHub prerelease v0.1.0-beta.1](https://github.com/Darrenbydesign/Web-Component-library/releases/tag/v0.1.0-beta.1) matched the reviewed notes. The tag points to [the verified commit](https://github.com/Darrenbydesign/Web-Component-library/commit/d9ebbaf5b4c42241f499a5fd8b6ec2d4338e01ee).
- `npm run test:package -- --published --smoke` passed locally using the public package. The fixture verified 51 typed imports, the production build, three icon styles, keyboard activation, theming and registration of the full library.

## Skipped checks and risks

No new visual design. Playwright WebKit does not certify Safari or iOS devices.

## Verdict and user acceptance

Local checks passed. The maintainer requested a manual GitHub Actions release from main. Final user review is pending.

## Next action

Review the published beta before choosing the next version.
