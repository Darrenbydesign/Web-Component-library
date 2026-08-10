# Component coverage roadmap

This roadmap tracks reusable system primitives rather than application-specific patterns. It complements the demo catalog without committing the library to APIs that have not completed a focused component-design pass.

## Evaluation filter

A candidate belongs in the library when it:

- recurs across unrelated products and workflows;
- centralizes meaningful semantics, accessibility, interaction, or state;
- has a stable composition contract with consumer-owned content;
- provides more value than native HTML plus existing tokens and utilities; and
- can be named without business or product terminology.

Priority reflects breadth of reuse, accessibility leverage, dependency value, and implementation cost. “Extend” means prefer an existing family over adding another custom element.

## Current coverage

| Category | Existing families |
| --- | --- |
| Actions | Button with icon-only and toggle states, link, command menu |
| Notification and feedback | Alert popover, tag, tooltip, progress |
| Selection | Checkbox, radio, switch, slider, form group |
| Navigation | Site navigation, side navigation, tabs |
| Containers | Button group, card, list |
| Inputs | Single-line, number, search, and date/time form control |
| Foundations | Icon, inherited themes, semantic and component tokens |

## Priority 1: core coverage gaps

| Category | Candidate | Disposition | Why it is a system primitive |
| --- | --- | --- | --- |
| Notification and feedback | Inline alert/banner | Extend `lw-alert` or share an alert foundation | The current alert is trigger-anchored, leaving no persistent page-level message presentation. |
| Notification and feedback | Toast and toast region | Add | Brief post-action notifications need consistent announcement, stacking, dismissal, action, and minimum reading-time behavior. |
| Selection | Select | Add, native-backed | Choosing one value from a fixed set is foundational form behavior not covered by the current input wrapper. |
| Navigation | Breadcrumbs | Add | Hierarchical location recurs across content, settings, documentation, and administration surfaces. |
| Containers | Dialog | Add, native `<dialog>` foundation | Modal content needs consistent labeling, focus placement, focus return, dismissal, and consumer-owned actions. |
| Containers | Accordion/disclosure | Add only where native `<details>` plus tokens is insufficient | Repeated reveal/hide sections are broadly reusable; the component must earn its API through grouping or coordinated state. |
| Inputs | Textarea | Add, native-backed | Multi-line entry has distinct sizing, validation, resize, and form behavior from the current internal `<input>`. |

## Priority 2: investigate after core coverage

| Category | Candidate | Disposition |
| --- | --- | --- |
| Selection | Combobox/autocomplete | Add after select; treat editable and select-only behaviors as distinct contracts. |
| Selection | Segmented or toggle group | Investigate only if roving focus and single/multiple selection recur. |
| Navigation | Pagination | Prefer a container around native links; add only when responsive and current-page behavior needs a shared contract. |
| Containers | Drawer | Investigate a generic overlay container after dialog; do not extract the site-navigation drawer prematurely. |
| Notification and feedback | Skeleton or alternate loading indicator | Investigate alongside existing indeterminate progress so each presentation has clear semantics. |
| Inputs | File input | Add only if native-backed labeling, status, and validation can remain separate from an upload workflow. |

## Missing category to validate: data display

The current taxonomy lacks a home for compact read-only representations. Start with a badge/status indicator because count and state semantics recur broadly. Treat avatars as a later candidate. Keep tables as consumer-owned native `<table>` markup with a styling/composition contract until sorting, selection, or virtualization requirements justify component behavior.

## Deliberate non-components

- Keep dividers, spacers, stacks, grids, skip links, and plain popovers as semantic HTML, CSS utilities, or documented composition.
- Keep steppers, wizards, timelines, empty states, dashboards, and date-range pickers as product patterns until multiple unrelated consumers establish a stable contract.
- Do not add a custom date picker while the existing native date and time input coverage satisfies the requirement.

## Reference baseline

- [Spectrum Web Components catalog](https://opensource.adobe.com/spectrum-web-components/index.html)
- [WAI-ARIA Authoring Practices patterns](https://www.w3.org/WAI/ARIA/apg/patterns/)
- [Material Web select](https://material-web.dev/components/select/)
- [Material Web text field and textarea](https://material-web.dev/components/text-field/)
- [Material Web icon button](https://material-web.dev/components/icon-button/)
- [Spectrum Web Components toast](https://opensource.adobe.com/spectrum-web-components/components/toast/)
- [WAI-ARIA modal dialog pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)
