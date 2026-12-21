# 03_implementation — Implement the agreed scope

## Inputs

- Working input for this change — approved `../02_design/output/<id>.md` or direct fix, documentation or release request.
- Component references only — `../../_shared/development/CONTEXT.md`, `../../_shared/design/design-principles.md`, `../../_shared/accessibility.md`, `../../_shared/verification.md`.
- For Figma implementation or interactive debugging consult [development skills](../../_shared/skills/development.md). For external guidance select one [source](../../_shared/references/CONTEXT.md).

Do not load unrelated family guides or previous runs. If required input is missing, identify the gap before proceeding.

## Process

1. Plan affected files and checks before editing. For documentation alone update relevant guidance and links. Use [workspace conventions](../../_meta/conventions.md) for routing changes.
2. For components update affected `src/components/`, exports in `src/index.ts`, examples in `index.html`, tests in `test/` and [component guides](../../docs/components/_template.md). Check the [documentation website](https://github.com/Darrenbydesign/lightwave-website) for affected examples.
3. Record changes and deviations. For user-visible changes identify the component, previous and new behavior and migration steps. For releases follow [release instructions](references/release.md).

## Outputs

Copy [implementation-plan](../../_templates/implementation-plan.md) to `stages/03_implementation/output/<id>.md` using the [record schema](../../_meta/work-record-schema.md).

## Check

Compare the diff with the agreed scope. Send contract changes back to [design](../02_design/CONTEXT.md), otherwise proceed to [verification](../04_verification/CONTEXT.md).
