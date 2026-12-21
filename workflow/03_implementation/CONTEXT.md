# Implementation

Use the approved `workflow/02_design/output/<id>.md` or a direct request for an existing behavior, example or documentation fix. Copy [implementation plan](../../_templates/implementation-plan.md) to `workflow/03_implementation/output/<id>.md`. Identify affected paths and checks before editing.

For components, apply [design principles](../../_shared/design-principles.md), [coding standards](../../_shared/coding-standards.md), [accessibility](../../_shared/accessibility.md) and the relevant [structure guide](../../_shared/component-structure/INDEX.md). Follow [demo requirements](../../_shared/verification.md).

Update affected files in `src/components/`, exports in `src/index.ts`, examples in `index.html`, tests in `test/` and guides in `docs/components/` as applicable. Use [the guide template](../../docs/components/_template.md) for new guides. Check the [documentation website repository](https://github.com/Darrenbydesign/lightwave-website) for affected examples. For docs alone, edit only the relevant guidance and links.

For user-visible changes, record the affected component, previous behavior, new behavior and migration steps in the implementation record. For a release, use the [GitHub release template](../../.github/RELEASE_TEMPLATE.md) and [release guide](../../docs/releasing.md). Link the relevant records or pull requests and omit empty categories.

**Check** Compare the diff to the request. Record actual changes and deviations. Return public contract changes to [design](../02_design/CONTEXT.md). Otherwise continue to [verification](../04_verification/CONTEXT.md).
