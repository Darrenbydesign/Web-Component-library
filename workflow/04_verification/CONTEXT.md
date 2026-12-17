# Verification

Read `workflow/03_implementation/output/<id>.md` and its acceptance criteria, or the review request and diff for a standalone review. Use [verification requirements](../../_shared/verification.md) and [package scripts](../../package.json). Run applicable commands from the repository root. For site changes also run `npm run site:check` and `npm run site:build`.

Copy [verification report](../../_templates/verification.md) to `workflow/04_verification/output/<id>.md`. Map each criterion to evidence. Include focused previews for visual changes and describe any skipped checks.

**Check** Record failures and return them to [implementation](../03_implementation/CONTEXT.md) for correction and retest. Present verified results for user review. Mark accepted only after explicit user acceptance.
