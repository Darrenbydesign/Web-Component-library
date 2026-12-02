# Tab Item (`lw-tab-item`)

## Core design intent

Tab Items are the controls that switch between related Tab Panels. They let the user choose which portion of the current page's content to view. Designer guidance: 2026-11-26.

## Initial intended usage

Place directly inside `lw-tab` and associate each item with a panel. Use a clear label that identifies that content group. The parent supplies selection and keyboard coordination.

## Inappropriate usage

Follow [Tabs' usage boundaries](./lw-tab.md): do not use these items as main site navigation, destination links, or a substitute for unrelated action buttons.

## API

Exported class: `LwTabItem`.

| Property / attribute | Type | Default | Behavior |
| --- | --- | --- | --- |
| `panel` | `string` | `''` | Matches a panel's `name`; written to `aria-controls`. |
| `selected` | `boolean` | `false` | Reflects selection and sets `aria-selected`. |
| `disabled` | `boolean` | `false` | Sets `aria-disabled`; parent user interactions skip disabled items. |

All properties reflect to attributes. No component-specific public methods or custom events are declared. The parent emits `lw-tab-change` when selecting a panel.

## Slots and styling

One default slot holds consumer-owned label content. `::part(label)` exposes the internal label span.

## Variants and intended scenarios

No variant property is implemented. Selected and disabled are states.

## Usage example

See the complete [Tabs composition](./lw-tab.md#usage-example). Item syntax: `<lw-tab-item panel="details">Details</lw-tab-item>`.

## Accessibility

The host receives `role="tab"`, `aria-selected`, `aria-disabled`, and `tabindex="0"` only when selected and enabled, otherwise `-1`. The parent coordinates panel relationships, arrow-key selection, Home/End, and Enter/Space. Supply meaningful naming content.

Source limitation: the item writes its `panel` value to `aria-controls`, potentially conflicting with a custom panel ID assigned by the parent. Focused browser verification remains pending.

Lighthouse: no isolated Tab Item score. The shared catalog scored 100/100 on 2026-10-07; this historical page result does not verify every item state. [Report](../../output/lighthouse/component-catalog-fixed.report.html).

## Sources

[Implementation](../../src/components/tabs/lw-tab-item/lw-tab-item.ts). Reviewed 2026-11-26. No runtime checks performed for this documentation edit.