# Tabs (`lw-tab`)

Documentation status: Core intent captured; usage guidance and component classification awaiting designer discussion. Technical source review: 2026-10-08, maintained Projects checkout.

## Core design intent

Tabs provide progressive disclosure for related groups of content within the same page. Users can view those groups without seeing all of them at once.

Intent supplied by the designer on 2026-10-08. The earlier Button Group discussion identifies Tabs as navigation back and forth between related content views, rather than an action or selection control.


Tab Items are the controls that switch between Tab Panels. Each panel is the main container for a distinct content group that relates to the neighboring groups. Together, they break dense information into smaller, easier-to-consume portions. This describes switching content, not a requirement for an animated transition.

Designer clarification: 2026-11-26. See [Tab Item](./lw-tab-item.md) and [Tab Panel](./lw-tab-panel.md).

## Initial intended usage

Present related content groups on one page, revealing the selected group. Specific usage scenarios await designer input.

## Inappropriate usage

Do not use Tabs as the main navigation for a site or experience. Tabs reveal related chunks of information within the same page; they do not route users to distinct paths or pages. Use destination-based navigation, such as links, for that purpose.

Tabs are appropriate when related information would make the screen too dense if presented all at once. Their role is progressive disclosure within the current page.

The recorded Button Group distinction also places actions and choices in Button Group rather than Tabs. Guidance supplied by the designer on 2026-10-08.

## API

The parent has no declared configurable properties. Public methods: `selectTab(tab: LwTabItem)` selects a tab and its corresponding panel; `syncSelection()` synchronizes relationships and selects the first marked tab, falling back to the first tab. Both return `void`.

The bubbling, composed `lw-tab-change` event has detail `{ panel: string }`. Selection synchronization also emits this event; it is not limited to user interaction.

### Child component APIs

| Component | Property / attribute | Type | Default | Purpose |
| --- | --- | --- | --- | --- |
| `lw-tab-item` | `panel` | `string` | `''` | Matches the target panel's `name`. |
| `lw-tab-item` | `selected` | `boolean` | `false` | Current selected tab. |
| `lw-tab-item` | `disabled` | `boolean` | `false` | Excluded from user click and keyboard selection. |
| `lw-tab-panel` | `name` | `string` | `''` | Identifier matched by a tab's `panel`. |
| `lw-tab-panel` | `selected` | `boolean` | `false` | Controls panel visibility. |

## Slots and content

The parent exposes `tabs` and `panels` slots. Direct `lw-tab-item` and `lw-tab-panel` children receive the corresponding slot automatically when no slot is supplied. Selection coordination recognizes direct children.

Each tab item has a default slot for consumer-owned naming content and exposes `::part(label)`. Each panel has a default slot for consumer-owned content.

## Variants and intended scenarios

No variant or orientation property is currently implemented. Selection and disabled status are states, not visual variants. Further designer guidance is pending.

## Usage example

```html
<lw-tab>
  <lw-tab-item panel="overview" selected>Overview</lw-tab-item>
  <lw-tab-item panel="details">Details</lw-tab-item>
  <lw-tab-panel name="overview">Overview content</lw-tab-panel>
  <lw-tab-panel name="details">Detailed content</lw-tab-panel>
</lw-tab>
```

## Accessibility

The parent renders `role="tablist"`. Child hosts receive `role="tab"`, `aria-selected`, `aria-disabled`, and a selected enabled tab stop. Panels receive `role="tabpanel"`, `tabindex="0"`, and `hidden` when inactive. The parent assigns IDs and connects tabs and panels using `aria-controls` and `aria-labelledby`.

Arrow keys wrap among enabled tabs and select immediately; Home/End select the first/last enabled tab. Enter/Space select the focused tab. Provide meaningful tab labels and unique matching panel names.

Source-review limitations: initial selection does not skip a disabled first tab; public `selectTab()` does not validate membership or disabled state. The child's update can overwrite `aria-controls` with `panel`, so custom panel IDs that differ from `name` need verification. No parent labeling option forwards a name to the internal tablist. These findings await focused browser verification.

Lighthouse evidence: the shared catalog scored **100/100** on 2026-10-07, mobile emulation, Lighthouse 13.5.0 / Chrome 154. This is not an isolated Tabs audit or a check of all interaction states. [Saved report](../../output/lighthouse/component-catalog-fixed.report.html).

## Sources

- [Tabs implementation](../../src/components/tabs/lw-tab/lw-tab.ts)
- [Tab item implementation](../../src/components/tabs/lw-tab-item/lw-tab-item.ts)
- [Tab panel implementation](../../src/components/tabs/lw-tab-panel/lw-tab-panel.ts)

## Open questions

- Which component group does Tabs belong to?
- Which initial scenarios and inappropriate uses should its guidance describe?
- Review styling hooks and verify the source-review accessibility limitations in the browser.