# Tab Panel (`lw-tab-panel`)

## Core design intent

A Tab Panel is the main container for a distinct content group that relates to the neighboring panels. Showing one group at a time makes dense information easier to consume. Designer guidance: 2026-11-26.

## Initial intended usage

Place directly inside `lw-tab`. Match its `name` to the controlling Tab Item's `panel`. Consumers own the panel's content and semantic structure.

## Inappropriate usage

Follow [Tabs' usage boundaries](./lw-tab.md): panels are related portions of the current page, not distinct routed pages or main site destinations.

## API

Exported class: `LwTabPanel`.

| Property / attribute | Type | Default | Behavior |
| --- | --- | --- | --- |
| `name` | `string` | `''` | Matches the controlling item's `panel`; becomes the host ID when no ID exists. |
| `selected` | `boolean` | `false` | Inactive panels receive `hidden`; the parent coordinates selection. |

Both properties reflect to attributes. No component-specific public methods or custom events are declared.

## Slots and content

One default slot accepts consumer-owned panel content inside an internal section. No named slots or shadow parts are declared.

## Variants and intended scenarios

No variant property is implemented. Selected is a visibility state.

## Usage example

See the complete [Tabs composition](./lw-tab.md#usage-example). Panel syntax: `<lw-tab-panel name="details">Detailed content</lw-tab-panel>`.

## Accessibility

The host receives `role="tabpanel"` and `tabindex="0"`; inactive panels are hidden. The parent sets `aria-labelledby` to the associated Tab Item's ID. Supply unique panel names and meaningful controlling labels. Custom IDs differing from names need verification against the item's `aria-controls` behavior.

Lighthouse: no isolated Tab Panel score. The shared catalog scored 100/100 on 2026-10-07; this historical page result does not verify every panel state. [Report](../../output/lighthouse/component-catalog-fixed.report.html). Focused browser verification remains pending.

## Sources

[Implementation](../../src/components/tabs/lw-tab-panel/lw-tab-panel.ts). Reviewed 2026-11-26. No runtime checks performed for this documentation edit.