---
status: verified
---
# release-docs-reminder

Source or previous record: Maintainer request on 2026-12-21 to keep the docs current without polling.

## Scope and affected paths

Add a reminder after a successful release in .github/workflows/publish.yml and document the handoff in docs/releasing.md.

## Planned checks

Run the summary step alone with a sample version. Confirm the website workflow accepts that exact version without publishing.

## Changes made

The summary links to the website workflow. The maintainer starts the sync and reviews the generated changes.

## Deviations and open issues

No component contract changes or new credentials.

## Next action

Review the [verification report](../../04_verification/output/release-docs-reminder.md).
