# Button Group

Component group: **Action components**.

Documentation status: Design intent and boundaries captured; technical details reviewed against the maintained Projects checkout; accessibility verification pending.

## Core design intent

Button Group houses buttons, inheriting [Button's](./lw-button.md) design intent and usage rules: users make choices and initiate actions within a flow of events in a system or interface.

The grouped buttons must relate to each other through the way they affect the UI on behalf of the user. Their relationship is the reason to group them.

Button Group brings together related actions that affect the same part of an experience. Those actions may work together, like Bold, Italic, and Underline, or represent mutually exclusive choices, like Left, Center, and Right alignment. Grouping communicates both their shared purpose and how the choices relate.

Intent and classification supplied by the designer on 2026-10-06.

## Initial intended usage

Use Button Group to house related button actions within an experience. Each button follows Button's usage rules; the group adds a relationship between their effects on the UI.

### Actions that can combine

In a document formatter, Bold, Italic, and Underline all act on the selected text. They can be applied together: choosing one does not require clearing the others.

### Mutually exclusive actions

An alignment group acts on the same text or paragraph, but Left, Center, and Right are alternatives. Choosing one replaces the current alignment rather than combining with it.

Both scenarios belong to the component's design intent. The current implementation supports both through `selection="multiple"` and `selection="single"`. Independent child toggles are also supported with `selection="none"`.

### Filtering choices

Button Group can sometimes support related filtering choices when the buttons act on the current content or data. Specific filtering scenarios and their interaction contract remain to be defined.

## Inappropriate usage

Do not group unrelated actions. Button's restrictions also apply: do not use the housed buttons to link to destinations, and reserve navigation-like actions for closed interactions or user flows as described in Button's documentation.

Further boundaries are awaiting designer discussion.

### Do not substitute for Tabs

Do not use Button Group as a tab interface. Tabs let users move back and forth between related content or data views within a shared experience. That interaction is navigation; Button Group's purpose is action or choice.

Filtering can fit Button Group when a choice changes the current view's results. Switching between distinct content panels calls for Tabs. A similar visual appearance does not make these interactions interchangeable.

This recommendation concerns the group pattern. Button's allowance for button controls within a tab interaction does not make Button Group a substitute for a Tabs component.

## API

Registered element: `lw-button-group`. Exported class: `LwButtonGroup`. Types: `LwButtonGroupGap`, `LwButtonGroupSelection`, and `LwButtonGroupChangeDetail`.

| Property / attribute | Values | Default | Behavior |
| --- | --- | --- | --- |
| `gap` | `none`, `small`, `medium`, `large` | `medium` | Spacing; `none` joins buttons into a segmented surface. |
| `selection` | `none`, `single`, `multiple` | `none` | Independent actions, exclusive pressed state, or combined pressed states. |

Read-only getters: `pressedButtons` returns pressed direct-child buttons; `values` returns each pressed button's `value`, falling back to trimmed text content.

Selection modes enable child toggle behavior. Single selection normalizes to at most one enabled pressed button; clicking chooses that button. Multiple selection preserves independent toggles. The group restores toggle behavior it enabled when selection is disabled or the group disconnects.

The bubbling, composed `lw-button-group-change` event is emitted after an enabled direct child is activated in a selection mode. Detail: `{ pressedButtons: LwButton[], values: string[] }`. Programmatic state changes are synchronized but do not emit this event.

Styling hooks: `--lw-comp-button-group-gap-{none,small,medium,large}`, `--lw-comp-button-group-segment-border-overlap`, and `--lw-comp-button-group-segment-border-radius`. No shadow parts are exposed.

## Slots and content

One unnamed slot holds consumer-owned content. Selection coordination recognizes only direct-child `lw-button` elements; wrapped or nested buttons are not managed. Supply meaningful child labels and an accessible group name where context requires it.

## Variants and intended scenarios

`selection="multiple"` supports combined actions such as formatting; `selection="single"` supports exclusive choices such as alignment. `selection="none"` leaves actions independent, including explicitly toggling children. `gap` controls spaced versus segmented presentation. Individual button variants remain child-owned.

## Usage example

Example of combined formatting actions:

```html
<lw-button-group selection="multiple" gap="none" aria-label="Text formatting">
  <lw-button value="bold">Bold</lw-button>
  <lw-button value="italic">Italic</lw-button>
  <lw-button value="underline">Underline</lw-button>
</lw-button-group>
```

Use `selection="single"` for exclusive alignment choices. Consumers implement effects on the document or UI; the group coordinates pressed state.

## Accessibility

### Implemented behavior and options

The host defaults to `role="group"` unless a role is supplied. Consumer `aria-label` or `aria-labelledby` names that host group. Children retain native button semantics and `aria-pressed` toggle states.

In every selection mode, enabled buttons retain their native tab order. The group does not write `tabindex`. In selection modes, arrow keys also move focus with wrapping, Home/End focus the first/last enabled button, and disabled buttons are skipped. Moving focus does not select; native Enter/Space activation changes state. When a button leaves the group, group-imposed toggle behavior is removed; consumer-authored toggles remain toggles.

Single selection uses pressed buttons rather than radio or tab semantics. It must not be presented as Tabs. Focused browser tests passed for single selection and arrow-key focus, independent toggles, spacing and segmented corners, control height, and consumer-controlled reflow. The shared initial-state catalog Lighthouse report scored 100/100; individual interaction states remain unaudited.

### Manual verification

Not checked yet.

### Lighthouse accessibility score

Status: **Measured catalog page: 100/100** (2026-10-07, Lighthouse 13.5.0, Chrome 154). Mobile emulation: 412 × 823, device scale factor 1.75. URL: `http://127.0.0.1:4173/`; initial page state, no interaction sequence. This is the shared catalog score, not an isolated component score. Reports: [HTML](../../output/lighthouse/component-catalog-fixed.report.html), [JSON](../../output/lighthouse/component-catalog-fixed.report.json). No automated audits failed. The baseline scored 97/100 with 28 contrast failures; darkening the shared demo secondary-text color from #64748b to #475569 resolved them. The baseline reports remain in output/lighthouse. Naming and target-size audits passed; the gap text and labels were contrast findings. Seven catalog and accessibility-token browser tests also passed. Component-specific states require separate audits.

## Sources

- [Existing Button implementation](../../src/components/button/lw-button/lw-button.ts)
- [Button Group implementation](../../src/components/button/lw-button-group/lw-button-group.ts)
- [Button Group styles](../../src/components/button/lw-button-group/lw-button-group.css)
- [Browser tests](../../test/e2e/button-group.e2e.ts)
- [Component exports](../../src/index.ts)

Source inventory and initial designer discussion: 2026-10-06.

## Open questions

- How should the group initially be used, and where is it inappropriate?
- Confirm implementation behavior fits the designer’s intended filtering scenarios.
