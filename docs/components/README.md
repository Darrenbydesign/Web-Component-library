# Component documentation

Each component has a dedicated Markdown file named after its custom element, for example `lw-button.md`. Start from [_template.md](./_template.md).

## How we document a component

1. Discuss the component with the designer: its core intent, initial usage, inappropriate usage, and the intended scenarios for its variants.
2. Inspect its TypeScript, CSS, exports, demos, and relevant tests to document the implemented API, content contract, variants, and accessibility behavior.
3. Record unanswered design questions explicitly. Do not infer design intent from implementation or describe planned features as available.
4. Include a minimal usage example consistent with both the implementation and the designer's guidance.
5. Record measured Lighthouse accessibility results against a rendered demo, with the tested state and report evidence.

Design guidance comes from the designer. Technical claims come from the current codebase. If they disagree, document the mismatch as an open question.

## Accessibility evidence

Lighthouse produces a page-level accessibility score, not an intrinsic component score. Associate each score with the demo page, component state, viewport, date, Lighthouse version, and saved report. Use **Not measured** until an audit has been run; never estimate a score from code inspection.

Document keyboard interaction, semantics, naming, focus behavior, and consumer responsibilities separately. Record manual checks separately from Lighthouse results: an automated score does not cover every accessibility requirement.

## Component index

- [Button (`lw-button`)](./lw-button.md) — Action component; design discussion in progress.
- [Link (`lw-link`)](./lw-link.md) — Action component; design discussion in progress.
- [Button Group](./lw-button-group.md) — Action component; design discussion in progress; implementation reviewed.

- [Tabs (`lw-tab`)](./lw-tab.md) — Progressive disclosure; design discussion in progress.

- [Tab Item](./lw-tab-item.md) — Control for switching panels.
- [Tab Panel](./lw-tab-panel.md) — Container for a related content group.

- [Menu (`lw-menu`)](./lw-menu.md) — Contextual disclosure of useful options; design discussion in progress.

- [Menu Item (`lw-menu-item`)](./lw-menu-item.md) — Single action or submenu parent.

- [Site Navigation (`lw-site-nav`)](./lw-site-nav.md) — Navigation component; primary travel across a site or application.
