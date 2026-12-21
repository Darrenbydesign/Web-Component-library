# Verification

Read `workflow/03_implementation/output/<id>.md` and its acceptance criteria, or the review request and diff for a standalone review. Use [verification requirements](../../_shared/verification.md) and [package scripts](../../package.json). Run applicable commands from the repository root. For API metadata changes run `npm run site:api` and `npm run site:check`. The separate website repository validates the documentation build.

Copy [verification report](../../_templates/verification.md) to `workflow/04_verification/output/<id>.md`. Map each criterion to evidence. Include focused previews for visual changes and describe any skipped checks.

For releases, check the [versioned notes](../../docs/releases/) against the [template](../../.github/RELEASE_TEMPLATE.md), merged changes and tests. Verify the version, release date, upgrade advice, fact source and contribution links. Record the npm version and integrity, matching Git tag, workflow run and GitHub release link in the report after publication.

**Check** Record failures and return them to [implementation](../03_implementation/CONTEXT.md) for correction and retest. Present verified results for user review. Mark accepted only after explicit user acceptance.
