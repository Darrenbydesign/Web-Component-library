# Subcomponent use

## Purpose

Use this guide when deciding whether a component family needs named child custom elements such as `lw-card-header`, `lw-list-media`, or `lw-breadcrumb-item`.

## When a subcomponent earns a place

Add a subcomponent when a recurring region has at least one meaningful responsibility that a bare slot cannot express reliably:

- stable semantic or accessibility behavior;
- reusable internal layout or styling anatomy;
- a constrained property contract of its own;
- coordination with a parent or sibling;
- automatic placement into an unambiguous parent slot;
- direct content that should remain consumer-owned while its wrapper stays consistent.

The region should recur across multiple instances and be nameable without referring to a specific product. A decorative wrapper or one-off spacing container does not earn a custom element.

## Family and naming model

- Name a child after its family and role: `lw-card-header`, `lw-card-media`, `lw-list-item`, `lw-site-nav-column`, or `lw-tab-panel`.
- Avoid generic global names such as `lw-header` when the contract only makes sense within one family.
- Keep family elements in the same source category and export each intentional public subcomponent.
- A subcomponent may be independently renderable, but its primary supported context should be clear from its name and documentation.

## Responsibility split

The parent owns relationships among regions. The subcomponent owns the stable anatomy inside one region. Consumer content remains inside the subcomponent's slots.

Examples in the current library:

- `lw-card` owns media/header/body/footer placement; card subcomponents own the media frame, heading stack, and footer/action layout.
- `lw-list-item` owns row composition; list media, header, and footer elements own their local anatomy.
- `lw-tab` owns selection, focus movement, and tab/panel relationships; tab items and panels expose the consumer content.
- `lw-breadcrumbs` owns the navigation landmark and ordered list; breadcrumb items own list-item and current-page coordination around consumer links or text.
- `lw-pagination` owns the navigation landmark and ordered list; pagination items own list-item, current-page, disabled, and responsive-optional coordination around consumer-owned native links.
- `lw-form-group` owns label/message/control association; `lw-label` and `lw-message` preserve modular consumer-authored field content.

## Automatic slot assignment

A family subcomponent may assign its own parent slot in `connectedCallback()` when all of the following are true:

- the intended slot is unambiguous from the element name;
- automatic placement makes the normal markup clearer;
- an explicitly supplied `slot` value is preserved;
- disconnecting or moving the element does not destroy consumer content.

Card header, media, and footer components follow this pattern. Do not auto-assign a slot when the same child type may serve several roles.

## Parent coordination

- Prefer direct-child coordination over querying arbitrary descendant depth.
- Use slot changes or a narrowly scoped observer when children may be added, removed, or reconfigured dynamically.
- Parent components may set roles, slot names, relationships, or contextual tokens on recognized family children, but must track what they manage so consumer-authored values are not accidentally removed.
- Let nested instances coordinate themselves. A parent should not flatten or globally manage every same-named descendant.
- Keep state ownership explicit: for example, tab selection belongs to the tab container, while a toggle button's pressed state belongs to that button unless a future selection-group contract intentionally takes ownership.

## Keep composition optional where possible

Do not force consumers to use a subcomponent when native content in a simple slot is sufficient. Subcomponents should clarify meaningful anatomy, not make basic content verbose.

Use a named slot alone when the parent only needs to place consumer content. Add a subcomponent when that region needs its own stable semantics, styling, properties, or coordination.

## Avoid

- Subcomponents for separators, spacers, generic stacks, or decorative wrappers.
- A child element whose only purpose is to satisfy a selector.
- Family children that hide headings, links, images, labels, or actions in opaque properties.
- Parent components that reach through a child shadow root to control its internals.
- Automatically overwriting an explicit consumer slot, role, ID, or ARIA attribute.
- Splitting one understandable component into many mandatory tags without a real responsibility boundary.

## Review questions

- What stable responsibility does this child own beyond placement?
- Is the role specific enough to belong to this family?
- Could a named slot or native element solve the same problem more simply?
- Does the parent coordinate only direct recognized children?
- Can the consumer still author the meaningful content and semantics inside the child?
