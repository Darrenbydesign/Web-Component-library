# Building and UX

- Keep APIs small and orthogonal. Use semantic names such as `medium` instead of `md`, and consistent state vocabulary across families. Group each component's TypeScript and separate CSS under its source family.
- Follow the reference → system → component token hierarchy. Inherit theme and `color-scheme` from the page or container.
- Let content conform to its container through CSS layout and container queries. Reuse one semantic content tree across responsive modes, preserving meaningful reading and focus order. Accommodate long content, font scaling, and optional anatomy.
- Release temporary state when a component stops managing a child or action. Restore consumer-owned values and preserve later consumer edits.
- Support DOM reordering, removal and reinsertion as normal operations. Reconcile current content and restart observers and listeners on connection. Test the next interaction after a move.
- When a change establishes a shared rule, inspect related components; apply relevant fixes within scope and identify broader follow-up work.

Use [component-structure/CONTEXT.md](component-structure/CONTEXT.md) for detailed rules and exceptions. Update the guide, affected examples, and verification together when a lasting decision changes.
