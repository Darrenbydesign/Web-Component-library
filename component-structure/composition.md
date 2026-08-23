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

`lw-button-group` owns gap and segmented edge treatment. Each `lw-button` keeps its own native button behavior and pressed state. The group may visually connect buttons without turning every button into a single selection model.

### Form anatomy

`lw-form-group` is the modular container for a slotted `lw-label`, one form control, and a slotted `lw-message`. It establishes label and description relationships while each control owns native value, focus, validation, reset, and form participation.

### Structured content families

Cards and lists use named family subcomponents for recurring media, header, footer, and action anatomy. The parent controls region layout; consumers continue to author headings, paragraphs, images, and controls.

### Navigation families

Navigation containers coordinate landmarks, list relationships, current state, disclosure, and responsive presentation around consumer-owned links and labels. The same navigation content serves desktop and narrow layouts.

### Overlays and feedback

Dialog and feedback containers own surface behavior, placement, dismissal coordination, and action layout. Consumers own the visible heading, message, close control, and actions.

### Native documented patterns

When native HTML already coordinates the interaction, keep it native. The grouped `<details name="…">` accordion pattern is documented and styled rather than wrapped in a custom composition API.

## State and events

- Put state on the element that conceptually owns it.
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
