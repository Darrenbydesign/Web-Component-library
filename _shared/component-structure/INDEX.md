# Component structure context

## Purpose

Use this index to select detailed guidance for the current component decision. Shared implementation and verification requirements live in [coding standards](../coding-standards.md) and [verification](../verification.md).

## Route by decision

| Need | Read next | Expected result |
| --- | --- | --- |
| Choose tokens, selectors, states, sizing, or responsive CSS | [`css-styling-posture.md`](css-styling-posture.md) | Styling that follows the token hierarchy and lets components conform to their containers |
| Decide whether behavior deserves a custom element | [`custom-elements.md`](custom-elements.md) | A native-first custom-element boundary with a small public contract |
| Decide whether a component family needs named child components | [`subcomponents.md`](subcomponents.md) | Subcomponents only for recurring, meaningful anatomy |
| Design light-DOM content and named slots | [`slots-and-light-dom.md`](slots-and-light-dom.md) | Consumer-owned semantics with stable anatomical slots |
| Assign responsibilities across a parent, children, and native elements | [`composition.md`](composition.md) | Clear ownership of layout, state, behavior, content, and events |
| Choose properties, attributes, states, or variants | [`properties-and-variants.md`](properties-and-variants.md) | Small, orthogonal APIs instead of combinatorial configuration |

## Relationship to other project context

- [`../../context.md`](../../context.md) defines the project purpose and success criteria.
- [`../../COMPONENT_ROADMAP.md`](../../COMPONENT_ROADMAP.md) records coverage, priorities, and deliberate non-components.
- [`../references.md`](../references.md) lists sources of inspiration; those sources do not override the decisions in this folder.
