# CSS styling posture

## Purpose

Use this guide when deciding how a component owns its box, consumes tokens, exposes customization, represents interaction states, or responds to its container.

## Token layers

CSS decisions flow through three intentional layers:

1. Reference tokens (`--lw-ref-*`) hold raw foundations such as color ramps, spacing steps, radii, type values, shadows, durations, and easing.
2. System tokens (`--lw-sys-*`) give those foundations semantic intent such as default text, raised surfaces, focus rings, control targets, feedback colors, and component spacing.
3. Component tokens (`--lw-comp-*`) map system intent to a reusable component part or state such as a button container, card padding, control border, or action alignment.

Component CSS should normally consume component or system tokens. Add or change a reference token only when the foundational scale itself needs a durable value. Avoid embedding a raw value in a component when an existing semantic decision already expresses the intent.

Use private custom properties such as `--_lw-*` only for calculations or state plumbing internal to one component stylesheet. They are not a public theming contract.

## The host owns the component box

- Treat the custom-element host as the public visual container: its size, shape, border, background, and placement are the values surrounding layout should see.
- Let an internal native control fill and inherit that container instead of maintaining a second competing height, radius, border, or background.
- Prefer minimum target sizes over fixed heights. Content and density tokens may make a component taller.
- Set `min-inline-size: 0` on flexible internal regions that must be allowed to shrink.
- Keep button labels on one line. If a row cannot fit, the consumer should reflow whole buttons or their container rather than wrapping text inside a button.
- Center icon and label content within buttons. Leading and trailing icon names describe logical order, not left and right alignment.

The `lw-button` and `lw-button-group` relationship is the model: the button host owns its shape, its native button fills that shape like water, and the group changes the hosts' contextual corners and border overlap without restyling separate internal boxes.

## Avoid redundant internal containers

- Do not render an internal wrapper when the custom-element host can own the same layout, surface, spacing, or container responsibility.
- Add an internal element only when it contributes native semantics, behavior, clipping, positioning, or a distinct stable part that the host cannot provide.
- Prefer direct slots over wrappers whose only job is to name or space a slotted region. The host can lay out label, control, and message slots directly.
- Keep semantic native containers when they add meaning. For example, a true multi-control `lw-form-group` may retain a `<fieldset>` and `<legend>`, while a single-field group should not render `.field`, `.field-label`, `.controls`, or `.field-message` divs.
- Apply the same test to every family: prefer `lw-card` as the card container over `lw-card > div.card-container`, unless the inner element has a responsibility the host cannot fulfill.

An internal wrapper must have an explainable responsibility beyond making the stylesheet easier to write.

## Layout and responsive behavior

- Use logical properties such as `inline-size`, `block-size`, `margin-inline`, and `inset-block-end` so direction and writing mode are not hard-coded.
- Make the component conform to the space its consumer gives it. Avoid viewport assumptions inside reusable components.
- Prefer Flexbox, Grid, wrapping, and container-aware layout over JavaScript measurement.
- Reuse the same semantic content across responsive states. CSS may change arrangement, visibility of decorative treatment, or presentation without creating separate desktop and mobile content trees.
- Default action regions to the logical end of their container. Allow wrapping when actions cannot fit on one line.
- Test long labels, optional regions, narrow containers, user font scaling, and mixed child heights—not only the ideal demo.

## State styling

- Express native states with native selectors when possible: `:hover`, `:active`, `:focus-visible`, `:disabled`, `:checked`, `:open`, `:user-valid`, and `:user-invalid`.
- Reflect public component state to host attributes when CSS, consumers, or debugging need to observe it.
- Use `data-*` attributes for internal or derived styling state only when a native selector or public attribute cannot express it. Do not silently turn internal data attributes into public API.
- Every interactive component needs a visible keyboard focus treatment. Focus styling should use the shared focus tokens.
- Disabled treatment must communicate unavailability without removing the element's understandable shape or content.
- Motion uses system duration and easing tokens and must have a `prefers-reduced-motion` path.
- Components inherit the page or container `color-scheme`. Do not stamp light or dark state onto every child with JavaScript.

## Styling light DOM and customization

- Use `::slotted()` for the direct slotted node only. When deeper anatomy needs reliable styling, give that anatomy a purposeful subcomponent rather than depending on selectors through arbitrary consumer markup.
- Expose CSS custom properties for intentional design decisions that consumers may theme across instances.
- Expose `::part()` only for stable internal anatomy that consumers reasonably need to target. Do not expose every wrapper.
- Prefer a constrained property when a layout change also affects behavior or semantics; prefer a token when the change is purely visual and continuous.
- Parent components may set component tokens on direct children to communicate context, as button groups do for segment radii and overlapping borders.

## Avoid

- Fixed control heights that fight content, density, or parent layout.
- Physical-direction names such as `left` and `right` when `start` and `end` express the intent.
- Raw color values for reusable states when semantic tokens exist.
- Duplicate borders, radii, or backgrounds on both host and internal control.
- Internal container elements that duplicate the host's box or exist only as styling hooks.
- Text truncation or hidden overflow as the default answer to a component that should reflow.
- Theme classes or attributes copied into every shadow tree by JavaScript.
- CSS selectors that depend on undocumented consumer DOM depth.

## Review questions

- Does the host represent the actual component box?
- Can the component shrink, grow, and reflow without clipping meaningful content?
- Does each style consume the correct token layer?
- Are focus, active, disabled, invalid, selected, and open states distinguishable where applicable?
- Does the same content work in narrow, wide, light, dark, compact, and reduced-motion conditions?
- Is every exposed token or part a deliberate public contract?
