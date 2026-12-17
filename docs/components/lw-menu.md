# Menu (`lw-menu`)

Documentation status: Designer intent and initial scenarios captured; component classification and inappropriate uses awaiting discussion. Technical source review: 2026-11-26, maintained Projects checkout.

## Core design intent

Menus reveal hidden affordances: actionable options that would make the interface too dense or compete with higher-priority information if always visible. They help users handle complex tasks without moving to a larger navigation bar or a more complex flow.

Menus also make options available in context for a particular region of an interface. Designer guidance: 2026-11-26.

## Initial intended usage

- Reveal useful options that do not need to remain visible all the time.
- Reduce density while keeping supporting capabilities available.
- Offer contextual options for a specific interface region.
- Support tasks locally without requiring a larger navigation structure or additional flow.

## Inappropriate usage

Do not use Menu for read-only content. Its contents must offer actions the user can take. Useful information in this context means actionable options, not standalone explanatory content. Further guidance on which actions must remain visible is pending.

## API

Exported class: `LwMenu`. Exported type: `LwMenuType`.

| Property | Attribute | Type / values | Default | Behavior |
| --- | --- | --- | --- | --- |
| `label` | `label` | `string` | `'Menu'` | Supplies the default host accessible name; explicit consumer `aria-label` is preserved. Not reflected. |
| `menuType` | `menu-type` | `'menu'` or `'submenu'` | `'menu'` | Reflected; submenu adds `popover="auto"` when no popover attribute exists. |

The host is the native popover container when `popover` is set. A regular menu does not automatically receive that attribute. Native `showPopover()`, `hidePopover()`, and `togglePopover()` methods apply when configured as a popover; these are platform methods, not custom component methods.

The component listens for bubbling `lw-menu-request-close` events from items. It hides an open popover; `detail.all === false` stops the request propagating to ancestor menus. It declares no custom output event of its own. Native popover `beforetoggle` and `toggle` events remain available.

## Slots and content

| Slot | Content contract |
| --- | --- |
| Default | Consumer-owned menu content. Keyboard coordination manages enabled direct-child `lw-menu-item` elements. |
| `menu-title` | Consumer-owned title content. This slot does not automatically supply the accessible name. |

Place a submenu directly inside the Menu Item that opens it. The item anchors the submenu to its outside edge, even when the action occupies only part of the row. Moving a submenu to another item changes its anchor automatically.

## Variants and intended scenarios

`menu-type="menu"` represents a regular menu; `menu-type="submenu"` marks a nested menu and enables default popover behavior. More specific designer guidance is pending. No separate visual variant property is declared.

## Usage example

```html
<button popovertarget="record-options">Record options</button>
<lw-menu id="record-options" popover label="Record options">
  <lw-menu-item>
    <button slot="action" type="button">Edit record</button>
  </lw-menu-item>
</lw-menu>
```

The consumer implements the edit action. Closing the menu does not perform that action by itself.

## Accessibility

The host defaults to `role="menu"` when no role is supplied and receives a default accessible name from `label`. Supply a contextual name instead of relying on the generic default.

On popover opening, the component establishes a tab stop and focuses the first enabled direct-child item. Arrow Up/Down wrap between enabled items; Home/End move to the first/last. Menu Items assign menuitem semantics to their simple host or slotted native action. Native popover behavior handles its own platform dismissal rules; submenu behavior additionally depends on Menu Item and trigger composition.

When a keyboard user opens a menu from a focused native trigger, Escape closes the menu and returns focus to that trigger. Pointer activation follows the browser’s native focus behavior. Dynamic disabled-state changes and screen-reader output still need verification. The actionable-options boundary is consistent with the implemented menu-item interaction model; read-only content is outside the intended use.

Lighthouse: no isolated Menu score. The shared initial-state catalog scored 100/100 on 2026-10-07, Lighthouse 13.5.0 / Chrome 154. Hidden and expanded menu states are not independently verified by that historical result. [Report](../../output/lighthouse/component-catalog-fixed.report.html).

## Sources

- [Menu implementation](../../src/components/menu/lw-menu/lw-menu.ts)
- [Menu styles](../../src/components/menu/lw-menu/lw-menu.css)
- [Menu Item implementation](../../src/components/menu/lw-menu-item/lw-menu-item.ts)

No runtime checks performed for this documentation edit.

## Open questions

- Which component group does Menu belong to?
- Which options should remain visible rather than being placed in a menu?
- What uses are inappropriate, and when should another component be used?