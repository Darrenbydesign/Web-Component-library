# Lightwave627 showcase

A local showcase and source-derived API reference for the LW component library. The cyan, near-black, pulse-line identity uses the supplied Lightwave627 visual references.

## Commands

Run from the library root:

- `npm run site:dev`: generate the API and start http://127.0.0.1:4321.
- `npm run site:build`: regenerate documentation and build the static site into `dist-site/`.
- `npm run site:preview`: preview the production build at http://127.0.0.1:4322.
- `npm run site:api`: regenerate `website/data/api.json`.
- `node --test scripts/check-site-api.mjs`: verify export coverage, inherited contracts, examples, and source privacy.

The original `npm run dev` catalog and `npm run build` library build are unchanged. No deployment is configured.

## Maintaining documentation

The generator reads `src/index.ts` with the installed TypeScript compiler. It documents decorated properties, defaults, reflected attributes, public methods and getters, inherited library members, literal template slots and custom events, CSS parts, and component tokens referenced in directly imported CSS. Development and production builds regenerate the data; component source edits refresh it during development.

Browser and Lit inherited APIs, dynamic slot/event names, and runtime-only behavior are not inferred. Review these against the source and existing authored component documents.

`examples.js` holds editorial summaries and composition examples. Every exported element has an example or a family composition containing it. Full core-capability coverage remains in the development catalog; showcase examples introduce components rather than enumerate all variants.

The button and progress playgrounds update their copyable markup. Search indexes names and properties; `/` opens it. Hash routes support deep links and browser history on a static host.

## Assets and accessibility

The two files in `assets/` are user-supplied artwork, copied without modification. Decoration respects reduced motion, and the theme switch changes the surrounding page's color scheme. Maintain readable contrast when adjusting the theme.


Each component page has one token table with collapsible purpose rows, plus combined name search, purpose and state filters. Groups start collapsed; filtering expands matching groups. Clearing filters restores the groups you opened or closed. States are derived from token names; Shared means no named state. Run `node --test scripts/check-token-browser.mjs` to verify classification and filtering across all components.


## Documentation structure

Consumer pages present the target npm installation flow using the package name in package.json. Publishing the package is a separate release step. Local preview and contributor commands stay in this README.

`documentation.js` owns family membership, anatomy notes, and visual design guidance. Recorded Button, Button Group, Link, Tabs, Menu, and Site Navigation intent is drawn from the authored component documents; the remaining usage guidance follows the project composition conventions. Update this content alongside reviewed design decisions.

Get started, Foundations, the catalog, and component pages share one documentation sidebar. All 50 elements are covered by 26 family pages. Child links open their API disclosure in the parent; old child routes redirect to that location. Family token tables include deduplicated tokens from the container and every part.

`learning-pages.js` holds npm onboarding and layout, state, composition, and theming patterns. Run `npm run site:check` for API, token, family coverage, and consumer-copy checks.
