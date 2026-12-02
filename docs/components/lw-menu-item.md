# Menu Item (`lw-menu-item`)

## Core design intent

A Menu Item represents either a single action or a parent action that reveals nested choices in a submenu. Designer guidance: 2026-11-26.

## Initial intended usage

Place items inside a Menu. Use a single item for one action. Use a parent item containing a submenu when related actions need another level of disclosure.

## Inappropriate usage

Follow [Menu's guidance](./lw-menu.md): items offer actionable options, not standalone read-only content. Further designer guidance is pending.

## API

Exported class: `LwMenuItem`.

| Property / attribute | Type | Default | Behavior |
| --- | --- | --- | --- |
| `disabled` | `boolean` | `false` | Reflected; blocks the item's click handler and causes the parent menu to skip it. |

| Public method | Behavior |
| --- | --- |
| `focus(options?: FocusOptions)` | Focuses the slotted action's native control, or the item itself for a simple item. Returns `void`. |
| `setTabbable(active: boolean)` | Sets the resolved action's tab index to 0 or -1. Returns `void`. |
| `isDisabled()` | Returns whether the item or its slotted action host is disabled. |

The bubbling, composed `lw-menu-request-close` event requests closure after enabled activation, except when the item is a submenu trigger. Arrow Left within a nested menu emits the same event with `{ all: false }`. The parent Menu consumes the request. Consumers implement the actual command; closure alone does not execute it.

## Slots and content

| Slot | Intended content / implementation contract |
| --- | --- |
| Default | Simple text command when there is no slotted action; also carries a nested submenu. |
| `action` | One action control. The first assigned element is resolved; a component's `controlElement` is used when available. |
| `leading` | Optional leading content. |
| `supporting-text` | Optional supporting content. |
| `trailing` | Optional trailing content. |

A submenu is a direct-child `lw-menu` with `menu-type="submenu"`. Its slotted parent action must configure the popover target; nesting alone does not wire opening behavior. No shadow parts are declared.

## Variants and intended scenarios

No variant property is implemented. Simple items, slotted-action items, and submenu parents are composition patterns. Disabled is a state.

## Usage example

```html
<lw-menu-item>
  <button slot="action" type="button">Edit record</button>
</lw-menu-item>
```

Submenu parent, placed within an enclosing Menu:

```html
<lw-menu-item>
  <lw-button slot="action" lw-menu-action popovertarget="export-options">
    Export
  </lw-button>
  <lw-menu id="export-options" menu-type="submenu" label="Export options">
    <lw-menu-item>
      <button slot="action" type="button">Export PDF</button>
    </lw-menu-item>
  </lw-menu>
</lw-menu-item>
```

Consumers supply the action handlers.

## Accessibility

Simple text items receive `role="menuitem"` on the host. With a slotted control, the wrapper receives `role="none"` and the resolved action receives `role="menuitem"`. The enclosing Menu coordinates roving focus and Arrow Up/Down, Home, and End.

Enter/Space activate a simple host item. Arrow Right activates a configured submenu trigger. Arrow Left from a nested item requests closure of the current menu. Popup ARIA is coordinated by the trigger, such as `lw-button` with `popovertarget`.

Disabled source behavior needs careful interpretation: the item checks disabled status to block its own handler and parent traversal, but does not itself assign `aria-disabled` or disable the nested native control. Consumer composition and browser verification must establish the full disabled experience.

Lighthouse: no isolated Menu Item score. The shared catalog scored 100/100 on 2026-10-07, Lighthouse 13.5.0 / Chrome 154. That historical initial-state page audit does not verify expanded submenus or all keyboard states. [Report](../../output/lighthouse/component-catalog-fixed.report.html).

## Sources

- [Implementation](../../src/components/menu/lw-menu-item/lw-menu-item.ts)
- [Styles](../../src/components/menu/lw-menu-item/lw-menu-item.css)
- [Menu implementation](../../src/components/menu/lw-menu/lw-menu.ts)
- [Button trigger implementation](../../src/components/button/lw-button/lw-button.ts)

Source reviewed 2026-11-26. No runtime checks performed for this documentation edit.

## Open questions

- Are there further inappropriate uses or limits on nesting?
- Which supporting content should accompany an action?
- Verify disabled semantics, focus return, and submenu keyboard behavior in a browser.