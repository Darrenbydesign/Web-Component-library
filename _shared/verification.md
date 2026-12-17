# Demonstration and verification

Update [catalog examples](../index.html) alongside component changes. Across the example set, demonstrate every documented core capability: properties, primary variants, states, actions, coordinated behaviors, and responsive presentation when applicable. Include realistic content, disabled states, and optional anatomy. Rare combinations and escape hatches need examples only when requested or necessary to explain a platform constraint.

Provide a focused preview in the state and viewport that best expose a visual change; add responsive views when materially different. Test the public behavior behind the demonstrations, rather than merely asserting internal markup. Unit tests cover logic; Playwright covers native interactions, focus, and the composed accessibility tree.

Before declaring component work ready, complete these checks:

| Check | Command |
| --- | --- |
| Unit tests | `npm test` |
| Relevant browser behavior | `npm run test:e2e -- <affected-specs>`; run the full suite when shared behavior changes |
| Production build and declarations | `npm run build` |
| Package contents and exports | `npm pack --dry-run`; inspect the output against `package.json` |

For documentation-only changes, check accuracy, local links, instruction consistency, and the diff. Report unrun checks and remaining limitations; automated checks do not replace visual review.
