# Web Component Library Context

## What we're building

We're building a lightweight, reusable web component library using Lit and TypeScript. The components provide consistent design, layout, interaction, and accessibility while staying close to standard HTML.

The library should help teams build faster without taking control away from the application using it. Consumers should still own their links, buttons, headings, lists, images, form content, and other meaningful HTML. Our components should enhance that content, not replace it.

## What success looks like

- Components work across different products, layouts, and content without product-specific assumptions.
- Native HTML semantics are preserved wherever possible.
- Keyboard, screen-reader, focus, labeling, state, and error behavior work correctly.
- Content remains visible and understandable in the light DOM when practical.
- APIs are small and predictable, using clear properties, slots, events, and CSS tokens.
- Responsive versions reuse the same content rather than maintaining separate desktop and mobile markup.
- Components inherit the page or container theme by default, including its `color-scheme`.
- Demos show realistic variants, interactions, layouts, disabled states, optional content, and edge cases.
- Unit tests verify component logic, while Playwright verifies real browser behavior and the composed accessibility tree.
- A component is considered ready when tests, browser checks, the production build, and package validation pass.

Most importantly, success means the components feel like dependable extensions of the web platform. A developer should be able to understand them by applying what they already know about HTML.

## What we're avoiding

- Recreating native controls with unnecessary custom JavaScript or ARIA.
- Adding a component when semantic HTML and shared CSS would do the job.
- Hiding or manufacturing content that should belong to the consumer.
- Large, rigid APIs that support only one expected markup structure.
- Product-specific components, terminology, workflows, or business rules.
- Separate copies of navigation or content for different screen sizes.
- JavaScript that stamps theme settings onto every component.
- Components that look complete in one ideal demo but fail with real content or unusual states.
- Tests that inspect only internal implementation details and miss what users or assistive technologies experience.
- Premature abstractions based on a single use case.

## Detailed authoring context

Use [`component-structure/INDEX.md`](component-structure/INDEX.md) to load the specific guidance needed for CSS styling, custom-element boundaries, subcomponents, slots and light DOM, composition, or properties and variants. These files record the library's current structural decisions. [`references.md`](references.md) records sources of inspiration, not architectural authority.

## Our decision rule

A new component belongs in the library when it solves a recurring problem, adds meaningful accessibility or interaction behavior, has a stable composition model, and provides more value than native HTML with the existing design tokens.

If native HTML already solves the problem well, we should style or document that approach instead of creating another custom element.
