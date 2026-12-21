---
status: implemented
---
# release-beta-1

The maintainer requested publication of the recent fixes, automated publishing and tagging, and a GitHub release template linked to ICM on 2026-12-20.

## Scope and affected paths

Release the fixes from #12 and #13 as the next beta. Update package metadata, release scripts, GitHub configuration, release notes, and the implementation and verification guides. Keep npm credentials out of the repository.

## Planned checks

Verify the version against npm and Git, run package and site checks and the three browser projects, test a clean consumer install, and compare the published archive and GitHub release with the prepared files.

## Changes made

See the release automation and versioned notes in this change.

## Deviations and open issues

[The first release run](https://github.com/Darrenbydesign/Web-Component-library/actions/runs/50732204932) stopped before upload. Firefox on Linux measured an 8 px gap as 8.000030517578125 px. Compare all four DOMRect differences to three decimal places in `test/e2e/button-group.e2e.ts` and repeat the browser checks. Component styles are unchanged.

[The second run](https://github.com/Darrenbydesign/Web-Component-library/actions/runs/50732968644) passed all 273 browser tests. npm parsed the unprefixed archive path as a GitHub repository and stopped before uploading. Use an explicit local path and dry-run the same publish arguments in validation. The local dry run passed with npm 11.21.3.

## Next action

Continue in [verification](../../04_verification/output/release-beta-1.md).
