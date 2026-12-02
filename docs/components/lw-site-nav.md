# Site Navigation (`lw-site-nav`)

Component group: **Navigation components**.

## Core design intent

Site Navigation shows paths through a site or application at the broad, macro level. It supports primary travel between the main areas of that experience.

Its items can be direct links to destinations or actions that reveal related groups of navigation items. Designer guidance: 2026-11-27.

## Initial intended usage

Provide primary navigation across a site or application. Use direct links for destinations and disclosure actions when related destinations need to be grouped.

## Inappropriate usage

Do not use Site Navigation for small-scale relationships between content items. Use Tabs or an Accordion when the task is to organize and disclose related content within a page or local region. Site Navigation serves primary travel across the broader site or application, rather than local content disclosure. Designer guidance: 2026-11-27.

## API

Exported class: `LwSiteNav`. Types: `LwSiteNavVariant`, `LwSiteNavPosition`.

| Property | Attribute | Type / values | Default | Behavior |
| --- | --- | --- | --- | --- |
| `variant` | `variant` | `basic`, `extended`, `mega` | `basic` | Reflected; passes layout context to navigation children. |
| `label` | `label` | `string` | `Primary navigation` | Names the internal native nav landmark; not reflected. |
| `position` | `position` | `sticky`, `static` | `sticky` | Reflected; selects positioning. |
| `open` | `open` | `boolean` | `false` | Reflected; compact drawer state. Wide mode clears this state. |
| `openLabel` | `open-label` | `string` | `Open navigation` | Accessible name for the compact toggle. |
| `closeLabel` | `close-label` | `string` | `Close navigation` | Accessible name for the drawer close control. |

Read-only getter: `isCompact` returns the current compact-mode boolean. Public methods `show()`, `hide()`, and `toggle()` return `void` and control the compact drawer. `show()` and `toggle()` have no opening effect in wide mode.

The bubbling, composed `lw-site-nav-open-change` event carries `{ open: boolean }` when the internal state-commit path changes `open`. It should not be assumed to report every direct property assignment. The component consumes `lw-site-nav-request-close` from descendants.

## Slots and content

| Slot | Content |
| --- | --- |
| Default | Navigation items; assigned `lw-site-nav-item` elements receive navigation context. |
| `logo` | Consumer-owned logo content. |
| `title` | Consumer-owned title content. |
| `secondary` | Consumer-owned secondary content. |

Child items use direct consumer links when they have no submenu. With a slotted `lw-site-nav-menu`, an internal button uses the item's `label` slot to disclose that group. Detailed child contracts belong in separate component files.

Styling parts: `bar`, `logo`, `title`, `secondary`, `toggle`, `navigation`, `drawer` (compact), and `close-button`. Component tokens control the surface, layout, and sticky positioning; see the linked stylesheet.

## Variants and intended scenarios

Implemented values: `basic`, `extended`, and `mega`. Their intended scenarios await designer discussion. `position` is a separate layout axis, and `open` is state.

Compact mode is derived from the host width: at or below 48 times the document root font size, navigation becomes a popover drawer. It reuses the same slotted content.

## Usage example

```html
<lw-site-nav label="Primary navigation">
  <a slot="logo" href="/">Example home</a>
  <lw-site-nav-item><a href="/products">Products</a></lw-site-nav-item>
  <lw-site-nav-item><a href="/support">Support</a></lw-site-nav-item>
</lw-site-nav>
```

Routes are consumer-owned examples.

## Accessibility

Uses a native nav landmark and list, consumer-owned destination links, and named native buttons for disclosure. The compact toggle exposes `aria-controls` and `aria-expanded`. Child disclosure controls expose their controlled group and expanded state. Explicit `hide()` requests focus return to the drawer toggle; link activation closes the compact drawer without that focus-return request.

These are source findings; focused keyboard, focus-return, and responsive accessibility verification remains pending for this documentation task.

Lighthouse: no isolated Site Navigation score. The shared initial-state catalog scored 100/100 on 2026-10-07, Lighthouse 13.5.0 / Chrome 154. This historical page result does not establish coverage of all drawer and submenu states. [Report](../../output/lighthouse/component-catalog-fixed.report.html).

## Sources

- [Implementation](../../src/components/navigation/lw-site-nav/lw-site-nav.ts)
- [Styles](../../src/components/navigation/lw-site-nav/lw-site-nav.css)
- [Item implementation](../../src/components/navigation/lw-site-nav-item/lw-site-nav-item.ts)

Reviewed 2026-11-27. No runtime checks performed for this documentation edit.

## Open questions

- Which scenarios should use basic, extended, and mega variants?
- Define the intent of each child component in its own documentation file.