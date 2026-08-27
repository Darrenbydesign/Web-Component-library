# Properties and variant choices

## Purpose

Use this guide when deciding whether a component option belongs in a property, attribute, slot, CSS token, method, event, or internal state.

## Choose the smallest correct mechanism

| Need | Preferred mechanism |
| --- | --- |
| Consumer-authored text, semantic HTML, media, label, message, or action | Default or named slot |
| Native control value, constraint, or behavior exposed at the host boundary | Property/attribute that follows the native name and type |
| Small observable capability or state | Boolean or constrained string property, usually reflected when CSS or consumers need it |
| Stable layout axis that changes component composition | Constrained string property such as `orientation`, `placement`, or `gap` |
| Continuous visual customization or theme decision | CSS custom property/token |
| Stable internal anatomy consumers need to style directly | `::part()` |
| Imperative behavior analogous to a native element | Public method such as `focus()`, `showModal()`, or `close()` |
| Meaningful state change crossing the component boundary | Bubbling, composed event |
| Derived implementation detail | Private field, reactive state, or internal `data-*` attribute |

Do not add a property when a slot, native attribute, token, or existing method already expresses the decision more naturally.

## Property admission

A public property should meet all of these conditions:

- consumers need to set or read it across unrelated uses;
- its meaning is stable and belongs to the component's responsibility;
- the component can document a clear type, default, and interaction with other properties;
- it does not replace meaningful consumer-authored content;
- it can be tested at the public host boundary.

Mirror native names where the component wraps a native control: `name`, `value`, `disabled`, `required`, `readonly`, `autocomplete`, `min`, `max`, `step`, `rows`, `multiple`, or `type`. Preserve native boolean semantics and avoid inventing synonyms.

Reflect a property to an attribute when it is useful for declarative markup, host styling, state inspection, or consumer observation. Do not reflect large objects or internal-only state.

## Accessible content properties

Do not use a generic accessibility-label property as a substitute for slotted content. Icon-only buttons receive consumer-owned text in the default slot, often visually hidden by the consumer. Form labels and messages are separate slotted components coordinated by `lw-form-group`.

Use a label-like string property only when the component represents a semantic container that needs a concise accessible name and visible/slotted anatomy is not the right contract. Even then, prefer familiar native naming and allow consumer-supplied ARIA where appropriate.

## Variant admission

A variant is a small, named, repeatable axis—not a snapshot of an entire component design.

Good variant axes are:

- mutually understandable values;
- limited in number;
- independent from other axes where possible;
- meaningful across many consumers;
- reflected to the host when CSS implements the presentation;
- backed by a clear default.

Current examples include:

- emphasis: button `variant="default | primary | ghost"`;
- semantic feedback: `state="generic | info | success | warning | danger"`;
- layout direction: `orientation="vertical | horizontal"`;
- logical position: placement and media-position values using `start` and `end`;
- contextual spacing: button-group `gap="none | small | medium | large"`;
- media treatment: constrained `size` and `shape` axes;
- density or sublist treatment where the option changes a recurring family layout.

Use a separate boolean capability or state when it is not a visual variant: `disabled`, `required`, `readonly`, `dismissible`, `toggle`, `pressed`, `expanded`, `open`, `selected`, or `customizable`.

## Container-owned options

Put a layout property on the container that has enough context to apply it correctly:

- A button group owns the gap between buttons and segmented corner/border treatment.
- A card owns orientation and media position; media owns its own size and shape.
- A form group owns vertical or horizontal arrangement of grouped controls.
- A toast region owns toast placement.

Do not repeat the same context property on every child when the parent can communicate it through layout or inherited component tokens.

## Tokens versus variants

Use a variant when consumers need a supported named mode with coordinated behavior or several related style changes. Use a token when consumers need to tune one design decision without creating a new semantic mode.

For example, `gap="small"` is a supported button-group layout choice; the exact spacing value belongs in a component token. A pill-shaped segmented group can override the segment-radius token without adding a new `pill` variant unless pill behavior becomes a distinct, recurring contract.

## Prevent combinatorial APIs

- Keep axes orthogonal instead of adding combined values such as `compact-horizontal-primary`.
- Do not add a variant for a one-off demo or product theme.
- Prefer composition when a mode changes the component's meaning or required anatomy substantially.
- Prefer a new focused component only when the concept has a distinct semantic and interaction contract.
- Document invalid or unsupported combinations when the type system cannot prevent them.

## Demonstrating the public contract

- Demonstrate every core property, variant, state, action, and coordinated behavior somewhere in the catalog examples for that component.
- Exercise those core capabilities through public-boundary tests; do not rely on markup presence alone for interactive behavior.
- Show realistic combinations that clarify how orthogonal capabilities work together, without attempting every combinatorial permutation.
- Do not require unconventional or escape-hatch examples unless the consumer asks for them or the example is necessary to document a platform limitation.

## Naming

- TypeScript properties use `camelCase`; HTML attributes use `kebab-case`.
- Boolean attributes describe the enabled capability or true state without `is-` prefixes.
- Use logical direction words: `start`, `end`, `block`, and `inline`.
- Use the same semantic state vocabulary across component families.
- Prefer familiar platform terms over library-specific synonyms.
- Reserve `data-*` for derived or internal state unless explicitly documented as a consumer convention.

## Review questions

- Could this decision be content in a slot, a native attribute, or a CSS token instead?
- Does the property belong to this component's responsibility?
- Is the default safe, unsurprising, and useful?
- Are variant axes small and independent?
- Does the container own context that would otherwise be duplicated on children?
- Have realistic combinations, disabled states, responsive layout, and accessibility behavior been demonstrated and tested?
- Does the example set visibly cover every core capability without implying that uncommon combinations are required?
