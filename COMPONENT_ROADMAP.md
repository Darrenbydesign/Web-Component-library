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
| Notification and feedback | Alert popover, inline alert, toast and toast region, tag/badge, tooltip, progress |
| Selection | Checkbox, radio, switch, slider, select, form group |
| Navigation | Site navigation, side navigation, tabs, breadcrumbs |
| Containers | Button group, card, list, dialog; native grouped disclosure pattern |
| Inputs | Single-line, multi-line, number, search, date/time, file, and color form controls |
| Foundations | Icon, inherited themes, semantic and component tokens |

## Priority 1: completed core coverage

| Category | Candidate | Disposition | Why it is a system primitive |
| --- | --- | --- | --- |
| Navigation | Breadcrumbs | Added | `lw-breadcrumbs` and `lw-breadcrumb-item` provide landmark, ordered-list, separator, and current-item coordination around consumer-owned destinations and content. |
| Containers | Dialog | Added, native `<dialog>` foundation | `lw-dialog` coordinates modal display, visible-title naming, focus placement and return, Escape dismissal, and consumer-owned close controls and actions. |
| Containers | Accordion/disclosure | Use native HTML | Grouped `<details name="…">` now supplies exclusive state without replacing native summary, keyboard, and content semantics; the demo and browser test document this pattern. |
| Inputs | Textarea | Added, native-backed | `lw-textarea` supplies multi-line sizing, validation, resize, reset, form association, and the shared `lw-form-group` label/message contract. |

## Priority 2: investigate after core coverage

| Category | Candidate | Disposition |
| --- | --- | --- |
| Selection | Combobox/autocomplete | Add after select; treat editable and select-only behaviors as distinct contracts. |
| Selection | Segmented or toggle group | Investigate only if roving focus and single/multiple selection recur. |
| Navigation | Pagination | Prefer a container around native links; add only when responsive and current-page behavior needs a shared contract. |
| Containers | Drawer | Investigate a generic overlay container after dialog; do not extract the site-navigation drawer prematurely. |
| Notification and feedback | Skeleton or alternate loading indicator | Investigate alongside existing indeterminate progress so each presentation has clear semantics. |
| Inputs | File input | Implemented as a native-backed `lw-form-control` type; upload workflow remains consumer-owned. |

## Missing category to validate: data display

The current taxonomy lacks a home for compact read-only representations. The existing `lw-tag` now covers badge/status presentation through a `variant="badge"` mode because count and state semantics recur broadly. Treat avatars as a later candidate. Keep tables as consumer-owned native `<table>` markup with a styling/composition contract until sorting, selection, or virtualization requirements justify component behavior.

### Table decision

Do not add `lw-table` yet. A wrapper around a slotted native table cannot style its cells through the component boundary or improve table semantics, and a custom row/cell anatomy would duplicate native markup while making caption, header association, and responsive behavior less reliable. Revisit the component when unrelated consumers establish a shared behavior contract for sorting, selection, column visibility, virtualization, or equivalent coordination; until then, document and style native table composition at the consumer boundary.

## Deliberate non-components

- Keep dividers, spacers, stacks, grids, skip links, and plain popovers as semantic HTML, CSS utilities, or documented composition.
- Keep accordion/disclosure as native `<details>` and `<summary>` markup, using a shared `name` for exclusive groups, until a recurring requirement exceeds the platform contract.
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
