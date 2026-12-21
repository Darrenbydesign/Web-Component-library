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

## npm package release

See the [current npm package](https://www.npmjs.com/package/lightwave-web-components), [beta.1 release notes](../docs/releases/v0.1.0-beta.1.md), [release guide](../docs/releasing.md) and [consumer setup](../README.md).

### Package cleanup

- [x] Publish under the permanent name `lightwave-web-components` with 50 component exports and a full-library entry point.
- [x] Generate individual ES component modules with matching JavaScript and TypeScript entry points. Existing component import paths are preserved. Lit stays external; the declaration dependency on `lit-html` is explicit. CSS processing and custom-element registration are preserved. CommonJS/UMD is excluded from the supported package format.
- [x] Use one generated icon sprite directory: `src/components/icon/lw-icon/fontawesome-symbols`. Generation and packaging share that source; the redundant sprite copies are removed.
- [x] Define and document installed icon assets through the `icons/*` exports and `sprite-base-path`. Verify a consumer production build under `/package-check/`, with solid, regular, and brands icons served from the app's public directory.
- [x] Add a root README with installation, individual and full-library imports, TypeScript use, consumer content, attributes, slots, events, theme overrides, icon setup, documentation links, and browser requirements.
- [x] Add the chosen MIT license and package metadata, including author, repository, issue tracker, and homepage. Preserve Font Awesome SVG attribution and copy its upstream license notice into the package; icon assets retain CC BY 4.0.
- [x] Keep an explicit package file allowlist and verify the archive includes the required JavaScript, declarations, sprites, README, license, and notices. Exclude development-only files and showcase assets from the package.
- [x] Add `prepack` to rebuild and validate package files, exports, dependency references, and sprite freshness. Add `prepublishOnly` to run unit, browser, and documentation checks before direct publication.

### Release validation

- [x] Run a clean dependency install, unit tests, browser tests, library build, documentation checks, and showcase build. The component suite covers Chromium, Firefox and WebKit. Verification on Safari and iOS remains open.
- [x] Inspect the dry-run archive and create a `.tgz` through the real `prepack` lifecycle. `npm run check:package` checks every declared module entry point, referenced package file, and required icon asset.
- [x] Install the `.tgz` in a fresh consumer fixture with `npm run test:package`. Verify all 51 typed module imports and a production build under a URL subpath. In Chromium, verify isolated component registration, full-library loading afterward, keyboard activation, a token override, and all three icon styles.

### Publication and follow-up

- [x] Prepare the initial preview as `0.1.0-beta.0` under `next`. Package and lockfile versions are synchronized; a later stable release can use `0.1.0` under `latest`.
- [x] Configure token authentication through `NPM_ACCESS_TOKEN` and `scripts/npm-publish.npmrc`; `npm whoami` verifies account `dsorrels27`. Add `publish:check` for a dry run and `publish:preview` for the actual public preview publication.
- [x] Publish `0.1.0-beta.0` under `next` and verify the public registry metadata and both archive hashes.
- [x] Install the published preview in a fresh app, repeat the consumer checks in Chromium, and record the release notes.
- [x] Commit the release changes and tag [v0.1.0-beta.0](https://github.com/Darrenbydesign/Web-Component-library/releases/tag/v0.1.0-beta.0) in Git.
- [x] Automate GitHub release notes for version tags and published releases with blank descriptions. The [beta workflow run](https://github.com/Darrenbydesign/Web-Component-library/actions/runs/49788353656) published the checked-in notes as a prerelease. See the [release guide](../docs/releasing.md#github-release-notes).
- [x] Add [manual publishing from main](../.github/workflows/publish.yml) with version validation, npm trusted publishing, automatic tagging and [templated release notes](../.github/RELEASE_TEMPLATE.md).
- [ ] Validate and publish a stable release under `latest`.
- [x] Document the ongoing release process in `docs/releasing.md`: choose a new version for each publication, run the checks, record changes, and verify the published package.

### Initial preview verification

| Check | Result |
| --- | --- |
| Clean dependency install | `npm ci --no-audit --no-fund` passed |
| Unit tests | 58 passed |
| Chromium browser tests | 68 passed |
| Documentation checks | 13 passed |
| Library build, declarations, and archive | Passed through `npm run test:package` and the `prepack` lifecycle |
| Installed consumer | 51 typed module imports, production build, and copied icon sprites passed |
| Consumer browser smoke check | Keyboard activation, theme override, rendered sprites, isolated imports, and subsequent full-library registration passed |
| Showcase production build | `npm run site:build` passed |
| Preview publish dry run | `npm run publish:check` passed authentication and release checks for the 170-file archive. |
| Published preview | npm SHA-1 and SHA-512 matched the tested archive. `npm run test:package -- --published --serve` and the Chromium consumer checks passed. |

Consumer fixtures and archives are generated under ignored `output/package-consumer/`. The local archive screenshot is saved at `output/playwright/package-release/consumer.png`.

## Reference baseline

- [Spectrum Web Components catalog](https://opensource.adobe.com/spectrum-web-components/index.html)
- [WAI-ARIA Authoring Practices patterns](https://www.w3.org/WAI/ARIA/apg/patterns/)
- [Material Web select](https://material-web.dev/components/select/)
- [Material Web text field and textarea](https://material-web.dev/components/text-field/)
- [Material Web icon button](https://material-web.dev/components/icon-button/)
- [Spectrum Web Components toast](https://opensource.adobe.com/spectrum-web-components/components/toast/)
- [WAI-ARIA modal dialog pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)
