# 04_verification — Verify observable outcomes

## Inputs

- Working input for this change — `../03_implementation/output/<id>.md` and linked criteria or a standalone review request and diff.
- Reference inputs — `../../_shared/verification.md`.
- For browser, visual or UX evidence consult [verification skills](../../_shared/skills/verification.md). For external guidance select one [source](../../_shared/references/CONTEXT.md).

Do not load unrelated work records or design exploration. If required input is missing, identify the gap before proceeding.

## Process

1. Map each acceptance criterion to evidence. For documentation check accuracy, paths and the diff. For workflow changes run `python -I _tools/links.py`.
2. For components run the [required checks](../../_shared/verification.md) from the repository root. For API metadata run `npm run site:api` and `npm run site:check`. The separate website repository validates its build. For releases follow [release checks](references/release.md).
3. Record results, focused visual previews where relevant, risks and skipped checks. Return failures to [implementation](../03_implementation/CONTEXT.md) and retest.

## Outputs

Copy [verification](../../_templates/verification.md) to `stages/04_verification/output/<id>.md` using the [record schema](../../_meta/work-record-schema.md).

## Check

Present the evidence for user review. Mark accepted only after explicit acceptance.
