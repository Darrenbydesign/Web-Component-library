# Custom-element use

## Purpose

Use this guide to decide whether a reusable problem should become an `lw-*` custom element and what responsibility that element should own.

## Admission rule

Create a custom element only when it solves a recurring system problem and adds a stable combination of semantics, accessibility, interaction, state coordination, layout, or theming beyond native HTML plus existing tokens.

Before creating one, ask:

1. Does a native element already provide the required semantics and behavior?
2. Could a documented native pattern plus shared tokens solve the problem?
3. Does the proposed element have a reusable public contract independent of one product or workflow?
4. Will centralizing the behavior reduce accessibility or interaction errors for consumers?

If the first two answers are yes and the remaining answers are weak, document the native pattern instead. Grouped `<details name="…">` is the current accordion example: the platform supplies the exclusive disclosure behavior, so the library does not add a redundant element.

## Native-backed elements

When a custom element is admitted, keep native HTML as its behavioral foundation wherever practical:

- Buttons render an internal native `<button>`.
- Links render an internal native `<a>`.
- Text, selection, range, select, and textarea controls use their corresponding native form controls.
- Form controls use `ElementInternals` when the host must participate in form submission, validation, reset, labels, or disabled state.
- Dialog uses native `<dialog>` for modal behavior.
- Popover and menu surfaces build on the HTML Popover API where it fits the interaction.

The custom element should coordinate and style the native element, not recreate the platform with generic elements and hand-authored ARIA.

Editable autocomplete remains a variation of `lw-form-control`, not a separate custom element. The consumer authors a native `<datalist>` as light-DOM input to the control, or elsewhere in the same tree, and supplies its ID through the control's `list` attribute. Because an internal shadow-root input cannot resolve that datalist directly, the component mirrors the referenced list internally while the consumer-authored datalist remains authoritative. Select-only choice remains `lw-select`.

`lw-table` is a light-DOM native-backed exception. Consumers author one direct-child `<table>` so captions, headers, row groups, cells, links, and actions remain native. The host coordinates sorting, filtering, responsive labels, density, and presentation. Use `variant="data"` for the richer toolbar and data-table surface while keeping sort, filter, and selection behavior explicit. Its stylesheet is root-scoped to `lw-table` instead of using shadow DOM because shadow `::slotted()` selectors cannot style descendants of the slotted table. Do not use this exception for components whose meaningful anatomy can be styled through ordinary slots or family subcomponents.

## Public boundary

- Use the `lw-` prefix and a name based on the reusable UI concept, not a product term.
- Keep the host's public API small: stable properties, attributes, slots, methods, events, parts, and tokens only.
- Mirror useful native methods such as `focus()`, `checkValidity()`, `reportValidity()`, `select()`, `showModal()`, and `close()` when the shadow boundary would otherwise hide expected behavior.
- Delegate focus when the host represents a single focusable native control.
- Redispatch meaningful native-like events from form-associated hosts when consumers need to listen at the custom-element boundary.
- Use composed custom events for library-specific state changes that must cross shadow boundaries.
- Preserve explicit consumer attributes and semantics. Only add or remove attributes the component can prove it owns.

## Content and accessible names

Consumers own meaningful content. Prefer visible or slotted text, headings, links, labels, messages, and actions over string properties that manufacture content inside the component.

Do not add a generic `a11y-label` property. For icon-only actions, the consumer supplies an accessible text node in light DOM and may apply its own `sr-only` utility. For form controls, `lw-form-group`, `lw-label`, and `lw-message` establish the label and description relationship. A component may derive internal native-control naming from that consumer-owned content when the shadow boundary requires it.

String label properties are appropriate only when a semantic container truly needs a concise name and there is no meaningful visible anatomy to slot. Prefer a visible heading or consumer-supplied native ARIA relationship when one exists.

## Internal implementation

- Keep implementation-only state private or reactive state rather than expanding public properties.
- Render the smallest internal structure that preserves native semantics and supports the layout contract.
- Let the host serve as the container when it already owns the component box; do not add an internal `div` solely for layout or styling.
- Observe light-DOM changes only when the component must coordinate direct children, labels, current state, or native control sources.
- Avoid deep ownership of arbitrary descendants. Coordinate direct family members and let nested components own themselves.
- Treat browser support fallbacks as progressive enhancement. Do not replace a sound native baseline solely to make every browser's presentation identical.

## Verification

Every new custom element should be verified at the boundary consumers and users experience:

- registration and public API behavior in unit tests;
- native keyboard and focus behavior in a real browser;
- composed accessibility-tree semantics;
- light-DOM content and form behavior where applicable;
- responsive and theme behavior;
- production build and package exports.

## Avoid

- A custom element that is only a styled `<div>` with no durable system responsibility.
- Reimplementing native controls with generic elements and ARIA.
- Product-specific names, workflow state, or business rules.
- Hidden content strings that consumers cannot author, translate, or inspect.
- Public methods or properties that merely expose internal implementation details.
- Separate custom elements for every visual wrapper.

## Review questions

- What does this element add beyond native HTML and current tokens?
- Which native element remains the semantic or behavioral foundation?
- What content and state remain owned by the consumer?
- Is the API understandable using existing HTML knowledge?
- Can the component be removed later without losing the meaning of its light-DOM content?
