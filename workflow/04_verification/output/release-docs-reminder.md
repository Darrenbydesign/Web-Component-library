---
status: verified
---
# release-docs-reminder

Source or previous record: [Implementation](../../03_implementation/output/release-docs-reminder.md)

## Acceptance criteria and evidence

The final step runs after successful release creation. Its summary links to the workflow and displays the release version without a leading v.

## Commands and results

Ran the two summary commands with Bash and VERSION=0.1.0-beta.1. The Markdown displayed the expected version and workflow link. The website workflow accepted the exact version in a feature branch test. The site already matched, so it skipped creating a branch.

## Preview links if applicable

The change affects only the maintainer workflow and guide.

## Skipped checks and risks

No live package publication or component changes. A maintainer must initiate the sync.

## Verdict and user acceptance

Ready for review on 2026-12-21. Acceptance pending.

## Next action

Merge the website workflow before using the release reminder.
