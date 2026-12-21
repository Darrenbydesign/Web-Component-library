# Development actions

Follow [skill selection](CONTEXT.md).

- For a Figma implementation, load `figma:figma-design-to-code` before calling get_design_context. Use `figma-implement-design` for the supplied node and reconcile visual details with the approved consumer API. Record unresolved discrepancies.
- For repeated live browser debugging, use `playwright-interactive` when its persistent runtime is available. Record reproducible steps and convert regressions into repository tests.
- For ordinary Lit, CSS or documentation edits use the [project guides](../development/CONTEXT.md). For final evidence use [verification skills](verification.md).
