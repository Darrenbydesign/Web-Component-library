# Component coverage roadmap

This roadmap tracks reusable system primitives rather than application-specific patterns. It complements the demo catalog without committing the library to APIs that have not completed a focused component-design pass.

## Evaluation filter

A candidate belongs in the library when it:

- recurs across unrelated products and workflows;
- centralizes meaningful semantics, accessibility, interaction, or state;
- has a stable composition contract with consumer-owned content;
- provides more value than native HTML plus existing tokens and utilities; and
- can be named without business or product terminology.

Priority reflects breadth of reuse, accessibility leverage, dependency value, and implementation cost. “Extend” means prefer an existing family over adding another custom element.

## Current coverage

| Category | Existing families |
| --- | --- |
| Actions | Button with icon-only and toggle states, single/multiple button-group selection, link, command menu |
| Notification and feedback | Alert popover, inline alert, toast and toast region, tag/badge, tooltip, progress |
| Selection | Checkbox, radio, switch, slider, select, form group |
| Navigation | Site navigation, side navigation, tabs, breadcrumbs, pagination |
| Containers | Button group, card, list, dialog; native grouped disclosure pattern |
| Inputs | Single-line, autocomplete via consumer datalist, multi-line, number, search, date/time, file, and color form controls |
| Data display | Native-backed table with responsive, controlled sorting/filtering, multi-select, density, and presentation coordination |
| Foundations | Icon, inherited themes, semantic and component tokens |

## Priority 1: completed core coverage

| Category | Candidate | Disposition | Why it is a system primitive |
| --- | --- | --- | --- |
| Navigation | Breadcrumbs | Added | `lw-breadcrumbs` and `lw-breadcrumb-item` provide landmark, ordered-list, separator, and current-item coordination around consumer-owned destinations and content. |
| Containers | Dialog | Added, native `<dialog>` foundation | `lw-dialog` coordinates modal display, visible-title naming, focus placement and return, Escape dismissal, and consumer-owned close controls and actions. |
| Containers | Accordion/disclosure | Use native HTML | Grouped `<details name="…">` now supplies exclusive state without replacing native summary, keyboard, and content semantics; the demo and browser test document this pattern. |
| Inputs | Textarea | Added, native-backed | `lw-textarea` supplies multi-line sizing, validation, resize, reset, form association, and the shared `lw-form-group` label/message contract. |

## Priority 2: resolved follow-up coverage

| Category | Candidate | Disposition |
| --- | --- | --- |
| Selection | Combobox/autocomplete | Extended native-backed `lw-form-control` instead of adding another element. Consumers author a native `<datalist>` and pass its ID through `list`; the control mirrors that authoritative list across its shadow boundary so the internal text input retains native editable autocomplete, browser suggestions, form participation, and the shared label/message contract. Select-only choice remains `lw-select`. |
| Selection | Segmented or toggle group | Extended `lw-button-group` with `selection="single"` and `selection="multiple"`. The group coordinates pressed states and roving focus while direct `lw-button` children retain native button and `aria-pressed` semantics. Independent toggle buttons remain available with the default `selection="none"`. |
| Navigation | Pagination | Added `lw-pagination` and `lw-pagination-item` around consumer-owned native links. The family supplies the labelled landmark, ordered-list semantics, current/disabled coordination, and optional-link collapse in narrow containers without owning URL or data-fetching logic. |
| Containers | Drawer | Resolved as a composition, not a new component. Use modal `lw-dialog` for blocking drawer-shaped surfaces and the Popover API for non-modal supplemental surfaces; add a drawer API only after placement introduces recurring behavior beyond those primitives. The site-navigation compact drawer remains family-specific. |
| Notification and feedback | Skeleton or alternate loading indicator | Resolved as a documented presentation pattern, not a custom element. Mark the affected native region `aria-busy="true"`, retain a concise status name where needed, and use existing indeterminate `lw-progress` when progress feedback should be announced. Skeleton shapes remain CSS owned by the consuming layout. |
| Inputs | File input | Implemented as a native-backed `lw-form-control` type; upload workflow remains consumer-owned. |

## Data display coverage

The taxonomy now includes reusable data display. The existing `lw-tag` covers badge/status presentation through a `variant="badge"` mode because count and state semantics recur broadly. Treat avatars as a later candidate.

### Table decision

Add `lw-table` as a light-DOM coordinator around one consumer-authored direct-child `<table>`. The recurring responsive transformation, controlled sorting and filtering affordances, multi-select coordination, density, striping, and data-type alignment contract now exceeds native HTML plus tokens. Native caption, header, row-group, row, cell, sort, filter, and selection controls remain authoritative; the family does not add row or cell subcomponents. `variant="data"` identifies the richer data-table presentation and toolbar composition, while `default` and `minimal` serve simpler semantic tables. Sorting, filtering, and multi-select remain independent table-level capabilities rather than implied data operations; filter and sort request events leave querying and row ordering to the consumer. Responsive mode derives visible, accessibility-hidden cell labels from column headers and restores explicit native-equivalent roles when grid styling changes table display values. Consumer-authored roles take precedence. Root-scoped component CSS is an explicit exception because shadow `::slotted()` styling cannot reach native table descendants. Column visibility and virtualization remain future admission decisions rather than implicit data-table behavior.

## Deliberate non-components

- Keep dividers, spacers, stacks, grids, skip links, and plain popovers as semantic HTML, CSS utilities, or documented composition.
- Keep accordion/disclosure as native `<details>` and `<summary>` markup, using a shared `name` for exclusive groups, until a recurring requirement exceeds the platform contract.
- Keep drawers as dialog or popover compositions until they require stable behavior beyond placement, surface styling, and the existing overlay contracts.
- Keep skeleton shapes as consumer-layout CSS inside a native `aria-busy` region; use `lw-progress` when loading feedback should be announced as progress.
- Keep steppers, wizards, timelines, empty states, dashboards, and date-range pickers as product patterns until multiple unrelated consumers establish a stable contract.
- Do not add a custom date picker while the existing native date and time input coverage satisfies the requirement.

## To do: npm package release

Work through these steps before the first public release. The packaging review identified the cleanup below; a fresh build, test run, and packed installation still need to verify release readiness.

### Package cleanup

- [ ] Choose the permanent npm package name or personal scope and check availability. Confirm which components belong in the first release.
- [ ] Generate individual ES component modules and align each public export with its JavaScript and TypeScript declarations. Component imports currently all resolve to the full library bundle. Keep Lit external as a dependency, preserve CSS processing and element registration, and retain CommonJS/UMD only if that usage will be supported and tested.
- [ ] Use one generated icon sprite directory. The generator currently writes to `src/components/icon/fontawesome-symbols`, while the packaging script copies from `src/components/icon/lw-icon/fontawesome-symbols`; remove the stale-output risk.
- [ ] Define and document how installed apps serve icon sprites. Verify asset URLs after an app production build, including deployment below a URL subpath, and document `sprite-base-path` or any required asset-copy step.
- [ ] Add a root `README.md` with installation, a working example, individual imports, attributes, slots, events, CSS tokens, theme overrides, icon setup, and supported browser requirements. Link detailed component documentation where appropriate.
- [ ] Choose the library license, add a root `LICENSE`, complete package metadata (license, author, repository, issue tracker, and homepage), and review third-party notices for the assets actually shipped.
- [ ] Keep an explicit package file allowlist. Inspect the archive for required JavaScript, declarations, assets, README, license, and notices; exclude development-only files. The demo, website, tests, and project notes can remain in the repository.
- [ ] Add a repeatable release check using `prepack` and/or `prepublishOnly` so packaging cannot silently publish an old `dist` folder.

### Release validation

- [ ] Run a clean dependency install, unit tests, browser tests, and production build: `npm ci`, `npm test`, `npm run test:e2e`, and `npm run build`. Confirm browser coverage matches the documented support policy; the current Playwright configuration covers Chromium only.
- [ ] Inspect `npm pack --dry-run`, then create the `.tgz` with `npm pack`. Verify every declared export and required asset is present in the archive.
- [ ] Install the `.tgz` in a separate small consumer app. Verify individual imports, TypeScript declarations, custom-element registration, icons, theme overrides, keyboard behavior, and the consumer's production build.

### Publication and follow-up

- [ ] Select the initial release version and tag. Suggested preview: `0.1.0-beta.0` under `next`, followed by `0.1.0` under `latest` after validation.
- [ ] Prepare npm publishing access with account two-factor authentication, `npm login`, and `npm whoami`. Publish the validated preview with `npm publish --access public --tag next` when the release is ready.
- [ ] Install the published preview from npm and repeat the consumer smoke check. Record release notes, commit release changes using semantic commit messages, tag the release, and publish the stable version after validation.
- [ ] Document the ongoing release process: select a new version for every publication, run the checks, record changes, and verify the published package.

## Reference baseline

- [Spectrum Web Components catalog](https://opensource.adobe.com/spectrum-web-components/index.html)
- [WAI-ARIA Authoring Practices patterns](https://www.w3.org/WAI/ARIA/apg/patterns/)
- [Material Web select](https://material-web.dev/components/select/)
- [Material Web text field and textarea](https://material-web.dev/components/text-field/)
- [Material Web icon button](https://material-web.dev/components/icon-button/)
- [Spectrum Web Components toast](https://opensource.adobe.com/spectrum-web-components/components/toast/)
- [WAI-ARIA modal dialog pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)
