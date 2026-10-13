# Link (`lw-link`)

Component group: **Action components**.

Documentation status: Component group, core design intent, and initial usage captured; further usage guidance and accessibility verification pending.

## Core design intent

Link enables navigation between a network of pages or screens that have a route. It also enables navigation to destinations external to the organization.

Intent and classification as an action component supplied by the designer on 2026-10-06.

## Initial intended usage

Use Link when the user follows a route to another page or screen within a network of destinations, or visits a destination outside the organization. The designer's Button guidance likewise identifies Link as the appropriate component for following a destination through a URL.

## Inappropriate usage

Never use Link to make a choice that advances an interface selection. Do not use it for form actions or interactions that submit a user's decision or choice in the UI; use Button for those actions.

The designer's Button guidance also excludes links for controls whose purpose is to change state within a closed interaction rather than follow a destination, including relevant tab, carousel, and wizard controls.

These restrictions concern the interaction's purpose, regardless of its visual treatment.

## API

Exported class: `LwLink`, available through `src/index.ts`.

### Properties and attributes

All four properties are strings, default to `''`, and reflect to host attributes.

| Property / attribute | Behavior |
| --- | --- |
| `href` | Forwarded to the internal anchor; omitted there when empty. |
| `target` | Forwarded to the internal anchor; omitted there when empty. |
| `rel` | Forwarded when nonempty. When empty and `target="_blank"`, the internal anchor receives `noreferrer noopener`. A supplied value replaces this fallback. |
| `download` | Forwarded only when the host has a `download` attribute. An empty attribute requests download without a suggested filename; a value supplies a suggested filename, subject to browser behavior. |

### Methods

| Method | Parameters / return value | Behavior |
| --- | --- | --- |
| `focus(options?)` | `FocusOptions`; returns `void` | Focuses the internal anchor when it exists. |

Read-only getter: `controlElement` exposes the native `HTMLAnchorElement`, or `null` before rendering.

### Events

No custom events are emitted. Consumers can observe the native bubbling, composed `click` event on the component.

### Styling hooks

Styles use system action-color tokens, `--lw-comp-link-label-color-active`, control-spacing tokens, the small reference radius, and shared focus-ring and offset tokens. No CSS shadow parts are exposed.

## Slots and content

| Slot | Accepted content | Required? | Consumer responsibilities |
| --- | --- | --- | --- |
| Default (unnamed) | Anchor content, typically destination text | No fallback content is provided | Provide a meaningful accessible name and content suitable inside an anchor; avoid nested interactive controls. |

No named slots or dedicated icon slots are implemented.

## Variants and intended scenarios

No variant property or alternative visual variants are currently implemented. Hover and focus are interaction states. `target` and `download` configure link behavior rather than visual variants.

### Planned button-like presentation

The designer requires an option for Link to render with a button-like visual treatment when navigation between experiences needs that presentation, such as a CMS page link styled as a button.

This option must retain Link's destination-based navigation and native anchor semantics. Its visual resemblance to Button does not make it appropriate for selections, form submission, or submitting a user's decision.

Status: **Design requirement; not implemented**. The API, available treatments, and precise visual interaction states have not yet been defined.

## Usage example

Implemented syntax for following a destination:

```html
<lw-link href="/projects">View projects</lw-link>
```

## Accessibility

### Implemented behavior and options

- Renders a native `<a>` in shadow DOM. A nonempty `href` supplies native link semantics and keyboard behavior; an anchor without `href` is not a normal keyboard-focusable link.
- Slotted text provides naming content. Consumers must describe the destination meaningfully.
- The public `focus()` method targets the anchor; whether it can receive focus depends on its native configuration.
- The stylesheet includes a `:focus-visible` outline and offset controlled by shared control tokens.
- Host `aria-label`, `aria-labelledby`, `aria-describedby`, and `aria-current` are not explicitly forwarded to the internal anchor. No dedicated API is implemented for these options.
- No disabled-state API is implemented.

These findings come from source inspection; browser behavior, accessible names, contrast, and focus visibility have not been manually verified.

### Manual verification

Not checked yet.

### Lighthouse accessibility score

Status: **Measured catalog page: 100/100** (2026-10-07, Lighthouse 13.5.0, Chrome 154). Mobile emulation: 412 × 823, device scale factor 1.75. URL: `http://127.0.0.1:4173/`; initial page state, no interaction sequence. This is the shared catalog score, not an isolated component score. Reports: [HTML](../../output/lighthouse/component-catalog-fixed.report.html), [JSON](../../output/lighthouse/component-catalog-fixed.report.json). No automated audits failed. The baseline scored 97/100 with 28 contrast failures; darkening the shared demo secondary-text color from #64748b to #475569 resolved them. The baseline reports remain in output/lighthouse. Naming and target-size audits passed; the gap text and labels were contrast findings. Seven catalog and accessibility-token browser tests also passed.

| Demo URL | Component state | Viewport / browser | Date | Lighthouse version | Accessibility score (0–100) | Report |
| --- | --- | --- | --- | --- | --- | --- |

The saved reports contain the measured shared catalog result; component-specific states require separate audits.

## Sources

- [Implementation](../../src/components/link/lw-link/lw-link.ts)
- [Link styles](../../src/components/link/lw-link/lw-link.css)
- [Shared styles](../../src/styles/shared.css)
- [Tokens](../../src/styles/tokens.css)
- [Exports](../../src/index.ts)
- [Demo page](../../index.html)
- [Component tests](../../test/components.test.ts) — registration coverage; no Link-specific behavior tests found.

Source review: 2026-10-06. The maintained checkout passed 58 unit tests and the production build. The focused browser run covered Button, Button Group, and token accessibility; Link-specific browser verification remains pending.

## Open questions

- Define the API and visual treatments for the planned button-like presentation option.
- What guidance applies to new-window and download behaviors?
- Which scenarios should receive accessibility verification?
