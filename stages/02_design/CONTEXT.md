# 02_design — Specify the public contract

## Inputs

- Working input for this change — confirmed `../01_discovery/output/<id>.md` or a direct design request.
- Reference inputs — `../../_shared/design/CONTEXT.md`, `../../_shared/accessibility.md`, `../../_shared/development/component-structure/CONTEXT.md`.
- For design exploration or review consult [design skills](../../_shared/skills/design.md). For external guidance select one [source](../../_shared/references/CONTEXT.md).

Do not load release details, unrelated records or implementation internals. If required input is missing, identify the gap before proceeding.

## Process

1. Check the matching `docs/components/<tag>.md` if present and relevant [decisions](../../decisions/CONTEXT.md).
2. Start with realistic consumer markup. Define ownership, defaults, states, keyboard behavior, focus, responsive behavior and compatibility.
3. Recommend a solution with tradeoffs and observable acceptance criteria.

## Outputs

Copy [component-spec](../../_templates/component-spec.md) to `stages/02_design/output/<id>.md` using the [record schema](../../_meta/work-record-schema.md).

## Check

Record user approval of the public contract before [implementation](../03_implementation/CONTEXT.md).
