# Button (`lw-button`)

Component group: **Action components**.

Documentation status: Design intent, usage guidance, and variant emphasis principles captured; accessibility verification pending. Technical details reviewed against the maintained Projects checkout on 2026-10-06.

## Core design intent

Button allows users to make choices and initiate an action within a flow of events in a system or interface.

This intent and its classification as an action component come from the designer (2026-10-06).

## Initial intended usage

Use Button on pages and within other components to move an experience forward based on user decisions. Its role is to initiate an action within the current flow.

Buttons can intentionally control movement within a closed interaction or user flow, such as tabs, carousels, and wizards. In these cases, the user changes a panel, advances a slide, or moves between steps within the interaction. This is distinct from following a destination through a network of pages or screens.

These examples describe the designer's usage principle; they do not establish that `lw-button` alone implements the semantics or keyboard behavior required by each enclosing pattern.

## Inappropriate usage

Do not use Button to link to a destination. The component has no destination-path API; use a link component when the interaction follows a URL.

Buttons should rarely serve as navigation tools between pages or screens. Tabs, carousels, and wizards are intentional exceptions when movement belongs to a closed user flow or interaction. A link is inappropriate for those controls when their purpose is to change the interaction's state rather than follow a destination.

Usage guidance supplied by the designer on 2026-10-06.

## API

Exported class: `LwButton`. Exported types: `LwButtonType`, `LwButtonVariant`, and `LwButtonPopoverTargetAction`. Exported through `src/index.ts`.

### Properties and attributes

All listed properties reflect to host attributes. `type`, `name`, `value`, and `disabled` are forwarded to the internal native button. Other properties coordinate state, styling, and popover behavior.

| Property / attribute | Type / allowed values | Default | Behavior |
| --- | --- | --- | --- |
| `type` | `'button' \| 'submit' \| 'reset'` | `'button'` | For `submit` or `reset`, the click handler calls `requestSubmit()` or `reset()` on the closest ancestor form. |
| `name` | `string` | `''` | Passed to the native button; omitted there when empty. |
| `value` | `string` | `''` | Passed to the native button. |
| `disabled` | `boolean` | `false` | Disables the native button and prevents the form-action handler from proceeding. Boolean attribute: omit it to enable the button. |
| `variant` | `'filled' \| 'outline' \| 'text' \| 'basic'` | `'basic'` | Selects the visual treatment. |
| `iconOnly` / `icon-only` | `boolean` | `false` | Square icon treatment; consumer still supplies default-slot naming text. |
| `toggle` | `boolean` | `false` | Enables native `aria-pressed` and toggles `pressed` on activation. |
| `pressed` | `boolean` | `false` | Toggle state; used when `toggle` is enabled. |
| `popoverTarget` / `popovertarget` | `string` | `''` | ID of a target in the same document or shadow root; coordinates opening and ARIA. |
| `popoverTargetAction` / `popovertargetaction` | `'toggle' \| 'show' \| 'hide'` | `'toggle'` | Chooses the popover action. |
| `menuAction` / `lw-menu-action` | `boolean` | `false` | Menu-row treatment; uses enclosing `lw-menu-item` as the popover source when available. |

The component calls `requestSubmit()` without a submitter argument. It does not implement form-associated custom-element behavior; forwarding `name` and `value` does not establish their inclusion in ancestor-form submission data.

### Methods

| Method | Parameters / return value | Behavior |
| --- | --- | --- |
| `focus(options?)` | `FocusOptions`; returns `void` | Forwards focus to the internal button when it exists. |

Read-only getter: `controlElement` exposes the native `HTMLButtonElement`, or `null` before rendering.

### Events

No custom events are emitted. Consumers can listen for the native bubbling, composed `click` event on `lw-button`.

### Styling hooks

CSS custom properties used by the button styles:

- `--lw-comp-button-container-background-default`
- `--lw-comp-button-container-background-hover`
- `--lw-comp-button-label-color-default`
- `--lw-comp-button-filled-container-background-default`
- `--lw-comp-button-filled-container-background-hover`
- `--lw-comp-button-filled-container-border-color-default`
- `--lw-comp-button-filled-label-color-default`
- `--lw-comp-button-outline-container-border-color-default`
- `--lw-comp-button-outline-label-color-default`
- `--lw-comp-button-content-gap`
- `--lw-comp-button-content-padding-inline`

Shared control tokens supply border width, radius, minimum height, and the focus ring. The basic border uses the shared control border-color token. Host styles own the visual surface; the internal button remains transparent. Additional tokens cover active, pressed, icon-only, per-corner radius, and menu-action treatments; see the linked CSS and token sources. No CSS shadow parts are exposed.

## Slots and content

| Slot | Accepted content | Required? | Consumer responsibilities |
| --- | --- | --- | --- |
| Default (unnamed) | Content placed inside the native button, typically a text label | No fallback content is provided | Supply an accessible label and content appropriate inside a native button. Avoid nested interactive controls. |

Named `leading-icon` and `trailing-icon` slots accept consumer-owned icons before and after the default-slot label. Provide decorative icons without duplicate accessible names; icon-only actions still need naming text in the default slot.

## Variants and intended scenarios

Variants express the level of emphasis an action needs within the user's experience. More color and visual presence draw more attention. Use greater emphasis when the action has earned that attention through its role in the UX flow and the primary goal of the current UI context.

Lower emphasis does not mean an action is unimportant. It means the action has less priority than the primary goal in that context.

This emphasis principle comes from the designer (2026-10-06). The relative mapping below follows the implemented visual treatments.

| Variant | How to select it | Implemented behavior | Intended scenario (designer) |
| --- | --- | --- | --- |
| Basic (default) | Omit `variant` or use `variant="basic"` | Surface background, standard text color, shared control border; hover changes the background. | Moderate emphasis for an action that needs visible presence without competing with the primary goal. |
| Filled | `variant="filled"` | Primary action background and border, on-primary label color; dedicated hover background. | Greatest emphasis for an action whose role in the current flow warrants the most attention. |
| Text | `variant="text"` | Transparent background and border at rest; inherits the general button hover background. | Lowest emphasis for an action with less priority than the primary goal of the current UI context. |
| Outline | `variant="outline"` | Transparent background with action-colored border and label; surface hover background. | Proposed intermediate emphasis; intended scenarios await designer input. |

Naming update: `primary` becomes `filled`, `ghost` becomes `text`, and `default` becomes `basic`. `outline` is new; its visual treatment is an implementation proposal for designer review. Old variant names are no longer supported. Button component tokens containing `primary` now use `filled`; system action-color tokens retain their semantic names.

Disabled, hover, and keyboard focus are states, not variants. Toggle state is implemented through `toggle` and `pressed`; no loading API is implemented.

## Usage example

Basic syntax for an action that advances the current flow:

```html
<lw-button>Continue</lw-button>
```

Attach a `click` listener to implement the consumer's action. The component does not provide a general action callback property.

## Accessibility

### Implemented behavior and options

- Renders a native `<button>` inside its shadow root, providing native button semantics and keyboard activation behavior.
- Slotted text supplies the button label. Consumers must provide meaningful naming content.
- `disabled` reaches the native control, which supplies native disabled behavior.
- Shared CSS provides a `:focus-visible` outline, with its appearance controlled by `--lw-comp-control-focus-ring`.
- The public `focus()` method targets the native button.
- The implementation does not forward host `aria-label`, `aria-labelledby`, `aria-describedby`, or `aria-pressed` attributes to the internal button. Icon-only naming uses consumer-owned default-slot text, which may be visually hidden. Toggle state has an explicit `toggle`/`pressed` API; host naming attributes should not be assumed to name the internal control.

These are source-review findings. Focused browser tests passed for icon-only naming, toggle state, focus visibility, contrast, target sizing, and reduced motion. Other behaviors and Lighthouse auditing remain pending.

Popover targets set `aria-controls`, `aria-haspopup="menu"`, and `aria-expanded` on the native button; expansion updates on target toggle events. The hard-coded menu popup type needs review if this API is used for non-menu popovers.

### Manual verification

Not checked yet.

### Lighthouse accessibility score

Status: **Measured catalog page: 100/100** (2026-10-07, Lighthouse 13.5.0, Chrome 154). Mobile emulation: 412 × 823, device scale factor 1.75. URL: `http://127.0.0.1:4173/`; initial page state, no interaction sequence. This is the shared catalog score, not an isolated component score. Reports: [HTML](../../output/lighthouse/component-catalog-fixed.report.html), [JSON](../../output/lighthouse/component-catalog-fixed.report.json). No automated audits failed. The baseline scored 97/100 with 28 contrast failures; darkening the shared demo secondary-text color from #64748b to #475569 resolved them. The baseline reports remain in output/lighthouse. Naming and target-size audits passed; the gap text and labels were contrast findings. Seven catalog and accessibility-token browser tests also passed.

| Demo URL | Component state | Viewport / browser | Date | Lighthouse version | Accessibility score (0–100) | Report |
| --- | --- | --- | --- | --- | --- | --- |

Scores will describe the audited demo page and state. No score is inferred from the implementation.

## Sources

- [Implementation](../../src/components/button/lw-button/lw-button.ts)
- [Button styles](../../src/components/button/lw-button/lw-button.css)
- [Shared styles](../../src/styles/shared.css)
- [Tokens](../../src/styles/tokens.css)
- [Style composition](../../src/styles/style-utils.ts)
- [Exports](../../src/index.ts)
- [Demo page](../../index.html)
- [Button browser tests](../../test/e2e/button.e2e.ts)
- [Button Group browser tests](../../test/e2e/button-group.e2e.ts)
- [Existing component tests](../../test/components.test.ts)

Source review and initial designer discussion: 2026-10-06. Maintained-checkout verification passed: 58 unit tests, production build, and 11 focused browser tests across Button, Button Group, and token accessibility.

## Open questions

- Confirm Outline’s visual treatment and its relative emphasis compared with Basic.
- Which demo scenarios should receive manual and Lighthouse accessibility verification?
