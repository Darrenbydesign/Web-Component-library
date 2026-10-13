# `<component-name>`

Documentation status: Awaiting designer discussion and source review.

## Core design intent

Awaiting designer input: What problem does this component solve, and which design principles shape it?

## Initial intended usage

Awaiting designer input: Where and how should consumers first use this component? Describe its content, composition, and expected interaction.

## Inappropriate usage

Awaiting designer input: Where should this component be avoided, and what should consumers use instead?

## API

Populate from the current implementation. Include supported properties and attributes, public methods, emitted events, and styling hooks where available. Explicitly record when a category has none.

### Properties and attributes

| Property | Attribute | Type / allowed values | Default | Behavior |
| --- | --- | --- | --- | --- |

### Methods

| Method | Parameters / return value | Behavior |
| --- | --- | --- |

### Events

| Event | Detail | Bubbles / composed | When emitted |
| --- | --- | --- | --- |

Distinguish custom events from native events consumers can observe.

### Styling hooks

| Hook | Kind | Intended effect |
| --- | --- | --- |

## Slots and content

| Slot / content region | Accepted content | Required? | Consumer responsibilities |
| --- | --- | --- | --- |

Verify actual `<slot>` elements in source. If the component uses light DOM without slots, describe its child-content contract instead. Describe composition constraints and fallback content where implemented.

## Variants and intended scenarios

Verify available variants in code; ask the designer for their intended scenarios. Distinguish variants from interaction states such as disabled or selected.

| Variant | How to select it | Implemented behavior | Intended scenario (designer) |
| --- | --- | --- | --- |

## Usage example

Add a minimal example after source review and designer discussion.

## Accessibility

### Implemented behavior and options

Document semantics, accessible naming, keyboard interaction, focus behavior, supported accessibility attributes/options, and relevant states from source review. Identify what the consumer must supply and any known limitations.

### Manual verification

| Check | Tested state | Result | Evidence / date |
| --- | --- | --- | --- |

Not checked yet.

### Lighthouse accessibility score

Status: **Not measured**.

| Demo URL | Component state | Viewport / browser | Date | Lighthouse version | Accessibility score (0–100) | Report |
| --- | --- | --- | --- | --- | --- | --- |

Record the page-level score for each audited scenario and explain relevant failures. Keep manual verification results separate.

## Sources

Link implementation, styles, exports, demo, and relevant tests. Record the date of source review and designer discussion.

## Open questions

Record unresolved design decisions, implementation mismatches, and missing verification here.
