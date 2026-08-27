# Component structure context

## Purpose

This folder records stable component-authoring decisions for the LW Web Component library. Load only the file relevant to the component decision being made; do not treat this folder as a checklist that every task must load in full.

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

- [`../context.md`](../context.md) defines the project purpose, success criteria, anti-goals, and component admission rule.
- [`../COMPONENT_ROADMAP.md`](../COMPONENT_ROADMAP.md) records coverage, priorities, and deliberate non-components.
- [`../references.md`](../references.md) lists sources of inspiration; those sources do not override the decisions in this folder.
- Source code, demos, and tests provide implementation evidence. If current code conflicts with this guidance, determine whether the code is legacy, an intentional exception, or evidence that this context needs an explicit decision update before copying the pattern.

## Maintenance rule

Keep these files stable across many component tasks. Record a principle here only after it is intentional and reusable. When a lasting decision changes, update the relevant guide, the affected component examples, and verification together.

## Core capability demonstration rule

Catalog examples must demonstrate every documented core capability of a component across the example set, including its primary variants, states, actions, coordinated behaviors, and responsive presentation when applicable. Tests must exercise the behavior behind those demonstrations. Core coverage does not require every possible combination.

Unconventional, rare, or escape-hatch uses are optional unless they are explicitly requested or needed to explain a platform constraint. This keeps the catalog complete without turning it into an inventory of speculative combinations.
