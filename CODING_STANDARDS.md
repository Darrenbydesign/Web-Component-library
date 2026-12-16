# Coding standards

## Working together

- Treat feedback and user-authored examples as clarification of shared intent. Carry reusable lessons into the appropriate guide; keep one-off choices local.
- Make new public APIs concrete with consumer markup early. Explain ownership and consequential tradeoffs, recommend an approach, and carry established conventions forward independently.
- Resolve differences between code and documented decisions before copying a pattern; code may be legacy or a deliberate exception.
- Keep investigation and tooling proportional to the decision. Use the smallest useful example to resolve uncertainty. Report what changed, why, and the verification evidence in concise, plain language.

## Building and UX

- Start with semantic HTML and existing tokens. Add a custom element only for a recurring, product-independent responsibility with a stable contract and value beyond that baseline.
- Keep meaningful content, native attributes, and actions consumer-owned in light DOM where practical. Use slots for content, native names for native behavior, constrained properties for capabilities or modes, and tokens for continuous visual choices.
- Let the host own the component box. Add internal elements only for responsibilities the host cannot fulfill. Parents coordinate group layout and relationships; children retain their actions and local state. Subcomponents need recurring responsibilities beyond placement.
- Keep APIs small and orthogonal. Use semantic names such as `medium` instead of `md`, and consistent state vocabulary across families. Group each component's TypeScript and separate CSS under its source family.
- Follow the reference → system → component token hierarchy. Inherit theme and `color-scheme` from the page or container.
- Let content conform to its container through CSS layout and container queries. Reuse one semantic content tree across responsive modes, preserving meaningful reading and focus order. Accommodate long content, font scaling, and optional anatomy.
- Develop brand expression and accessibility together: native behavior, keyboard operation, visible focus, accessible names, contrast, understandable states and errors, and reduced motion. Document necessary platform exceptions and verify them in a browser.
- Preserve native keyboard behavior and tab order. Only coordinate focus when the interaction pattern requires it.
- Release temporary state when a component stops managing a child or action. Restore consumer-owned values and preserve later consumer edits.
- Support DOM reordering, removal and reinsertion as normal operations. Reconcile current content and restart observers and listeners on connection. Test the next interaction after a move.
- When a change establishes a shared rule, inspect related components; apply relevant fixes within scope and identify broader follow-up work.

Use [component-structure/INDEX.md](component-structure/INDEX.md) for detailed rules and exceptions. Update the guide, affected examples, and verification together when a lasting decision changes.

## Demonstration and verification

Update [catalog examples](index.html) alongside component changes. Across the example set, demonstrate every documented core capability: properties, primary variants, states, actions, coordinated behaviors, and responsive presentation when applicable. Include realistic content, disabled states, and optional anatomy. Rare combinations and escape hatches need examples only when requested or necessary to explain a platform constraint.

Provide a focused preview in the state and viewport that best expose a visual change; add responsive views when materially different. Test the public behavior behind the demonstrations, rather than merely asserting internal markup. Unit tests cover logic; Playwright covers native interactions, focus, and the composed accessibility tree.

Before declaring component work ready, complete these checks:

| Check | Command |
| --- | --- |
| Unit tests | `npm test` |
| Relevant browser behavior | `npm run test:e2e -- <affected-specs>`; run the full suite when shared behavior changes |
| Production build and declarations | `npm run build` |
| Package contents and exports | `npm pack --dry-run`; inspect the output against `package.json` |

For documentation-only changes, check accuracy, local links, instruction consistency, and the diff. Report unrun checks and remaining limitations; automated checks do not replace visual review.
