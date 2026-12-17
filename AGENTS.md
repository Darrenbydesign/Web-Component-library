# Web Component Library

Build reusable Lit and TypeScript components around native HTML. Start with [working together](_shared/collaboration.md). Read only the route that applies.

| Task | Start here |
| --- | --- |
| Understand scope or priorities | [Project context](context.md) and [roadmap](COMPONENT_ROADMAP.md) |
| Evaluate a new component or unclear need | [01 Discovery](workflow/01_discovery/CONTEXT.md) |
| Propose or change a public contract | [02 Design](workflow/02_design/CONTEXT.md) |
| Implement an approved design, fix a bug, edit docs or update examples | [03 Implementation](workflow/03_implementation/CONTEXT.md) |
| Review work or check readiness | [04 Verification](workflow/04_verification/CONTEXT.md) |
| Look up an architectural rule or its rationale | [Structure index](_shared/component-structure/INDEX.md) and [decisions](decisions/CONTEXT.md) |
| Prepare a release | [Release guide](docs/releasing.md) |

## Resume work

Use one descriptive ID per change, such as `lw-menu-focus-return`. Look for `workflow/*/output/<id>.md` before starting. Read the highest numbered record first and follow its links. For a new change, start at the first applicable stage. Copy that stage's template into its output folder, replacing placeholders and linking the previous record if present.

Keep the current status and next action in the latest record. Record actual user decisions with dates. If a check fails, update that record with the blocker and retry after correction. If scope changes, mark later records superseded and return to the affected stage. Ignore superseded records when resuming. Reuse explicit approval already given for the same scope.
