# Component composition decisions

## Purpose

Use this guide to decide how responsibilities are divided among a component container, its native foundation, family subcomponents, slotted consumer content, and surrounding layout.

## Decision sequence

Make composition decisions in this order:

1. Start with the native semantic structure and interaction model.
2. Decide whether tokens and documented native markup are sufficient.
3. If a custom element is justified, give one parent ownership of the recurring system responsibility.
4. Keep meaningful content and actions in consumer-owned light DOM.
5. Add named slots for stable regions the parent must place.
6. Add family subcomponents only when a region has semantics, styling, properties, or coordination of its own.
7. Add properties or variants only for stable axes that cannot be expressed better by native markup, slots, or tokens.

Composition should make the normal HTML easier to understand, not require consumers to memorize an internal rendering system.

## Ownership model

### Parent/container owns

- layout among direct regions or children;
- group semantics and accessible relationships;
- coordination such as selection, expansion, current item, dismissal, placement, or focus movement when those are group responsibilities;
- contextual styling such as gaps, segment edges, and action alignment;
- responsive rearrangement of the same content.

### Child or native control owns

- its own native action and focus behavior;
- local state that is not a group selection contract;
- its value, checked, pressed, selected, disabled, or validation state when that state belongs to the control;
- the stable anatomy inside a family subcomponent.

### Consumer owns

- text, headings, labels, messages, and translations;
- links and destinations;
- images, icons, and alternative text;
- form options and values;
- which actions exist and what they do;
- surrounding layout decisions such as when a button row should wrap.

## Established composition patterns

### Contextual containers

`lw-button-group` owns gap and segmented edge treatment. Each `lw-button` keeps its own native button behavior and pressed state. The default group may visually connect independent buttons without imposing a selection model. When `selection="single"` or `selection="multiple"` is explicit, the group coordinates pressed states across its direct buttons and leaves their native tab order unchanged; it does not replace their button or `aria-pressed` semantics. When a button leaves the group, the group restores only the toggle state it imposed.

### Form anatomy

`lw-form-group` is the modular container for a slotted `lw-label`, one form control, and a slotted `lw-message`. It establishes label and description relationships while each control owns native value, focus, validation, reset, and form participation.

### Structured content families

Cards and lists use named family subcomponents for recurring media, header, footer, and action anatomy. The parent controls region layout; consumers continue to author headings, paragraphs, images, and controls.

### Native data tables

`lw-table` coordinates one consumer-authored direct-child `<table>`. The native table owns its caption, header associations, row groups, cells, and embedded actions. The `variant="data"` presentation opts into the richer data-table composition, including the coordinated toolbar and control surface; `default` and `minimal` remain simpler semantic table presentations. Table-level `sortable`, `filterable`, and `selection="multiple"` options independently activate behavior, so choosing the data variant never implies consumer data logic or selection state. The host owns the filter-toolbar layout, sort affordances and ARIA state, multi-select coordination, density, striping, data-type alignment, and the responsive transformation of that same semantic tree. It emits keyed filter and sort request events; consumers remain responsible for combining text or actionable-tag filters, querying their data, hiding or replacing rows, and ordering results. Every comparable data column may expose its own sort control, while selection and action utility columns remain unsorted. A consumer-authored table-level sort control uses the same request contract so sorting remains available when responsive presentation visually clips the column-header controls. Selection controls remain native and consumer-authored while the host coordinates select-all, indeterminate, selected-row, and status states; bulk and cell actions remain consumer-authored controls. Header alignment follows the corresponding column data: text starts, numeric values end, and selection, status, icon, and action content centers. In responsive mode, the host derives visible cell labels from the column headers and restores explicit table, caption, row-group, row, header, and cell roles as a cross-browser safeguard when CSS changes native table display values. Consumer-authored roles take precedence. Table row and cell subcomponents are intentionally omitted because they would duplicate native table anatomy.

### Navigation families

Navigation containers coordinate landmarks, list relationships, current state, disclosure, and responsive presentation around consumer-owned links and labels. The same navigation content serves desktop and narrow layouts.

`lw-pagination` and `lw-pagination-item` follow that rule around native links. The parent owns the labelled landmark and ordered list; items coordinate current and disabled state and may mark intermediate links as optional for narrow-container collapse. Consumers retain destinations, page labels, ellipses, and data-fetching behavior. Items reapply their current and disabled action state on connection so consumers can reorder or remove and reinsert them.

### Overlays and feedback

Dialog and feedback containers own surface behavior, placement, dismissal coordination, and action layout. Consumers own the visible heading, message, close control, and actions.

### Native documented patterns

When native HTML already coordinates the interaction, keep it native. The grouped `<details name="…">` accordion pattern is documented and styled rather than wrapped in a custom composition API.

## State and events

- Put state on the element that conceptually owns it.
- Treat consumer DOM reordering, removal, and reinsertion as normal lifecycle events. Release temporary state when a child leaves a coordinator, preserve consumer-owned values, and reapply component-managed state on reconnection.
- A parent may synchronize recognized direct children when the group contract requires one coordinated state, as tabs do.
- Do not make a container own child state merely because it can query the children.
- Reflect public state that consumers or CSS need to observe.
- Use bubbling, composed events for meaningful cross-boundary changes.
- Preserve native event expectations where a custom-element host represents a native control.
- Return focus to the invoking control when an overlay closes and that relationship belongs to the overlay contract.

## Responsive and overflow decisions

- Maintain one semantic content tree across responsive modes.
- Let containers rearrange or wrap complete child components.
- Do not wrap button text to solve a crowded action row; reflow the buttons.
- Do not force child components to keep a fixed internal height when the parent establishes shared height or stretch behavior.
- Avoid duplicating actions or navigation for different breakpoints.

## Composition exceptions

An exception is acceptable when a browser content model or accessibility boundary prevents the preferred direct composition. Document the reason, keep the consumer source authoritative, and add browser tests. The internal select mirroring slotted options is an example.

The table family uses a different documented exception: the native table remains in light DOM and the component installs root-scoped styles because a shadow slot cannot reach the table's descendant cells. This preserves the consumer-authored table model while allowing the host to coordinate responsive and interactive behavior.

## Avoid

- Parent components that own every aspect of their children's content and state.
- Child components that reach into parent shadow roots.
- Multiple markup trees for responsive presentations.
- A single component with many unrelated modes that should be separate native or family concepts.
- A mandatory subcomponent for content a default slot can express clearly.
- Custom coordination that duplicates a current native platform feature.

## Review questions

- Is every responsibility owned by the smallest correct layer?
- Is the semantic DOM understandable before component styling?
- Does the parent coordinate only what is truly a group concern?
- Are consumer content and actions still replaceable and translatable?
- Can responsive layout change without duplicating content or interaction state?
- Is any exception to native or slotted composition explicitly justified and tested?
