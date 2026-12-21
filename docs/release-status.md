# Lightwave Web Components releases

## 0.1.0-beta.1

The [second beta](releases/v0.1.0-beta.1.md) shipped on 2026-12-20 under `next`. It fixes keyboard access and state after DOM changes and improves list, menu and select behavior. See the [verification record](../workflow/04_verification/output/release-beta-1.md) for the workflow, archive integrity and browser checks.

## 0.1.0-beta.0

[The first public beta](https://www.npmjs.com/package/lightwave-web-components/v/0.1.0-beta.0) includes 50 individual component modules, a full-library entry point, TypeScript declarations and three icon sprites. The library uses the MIT license. Font Awesome icons retain their CC BY 4.0 license.

```sh
npm install lightwave-web-components@0.1.0-beta.0
```

Both `next` and `latest` resolved to this beta at verification. An unversioned install therefore selected the beta. Public APIs may change before the first stable release. See the [README](../README.md) for imports and icon setup.

### Initial beta verification

- Before publication, 58 unit tests, 68 Chromium tests and 13 documentation checks passed. The library, declarations, showcase and 170-file archive built successfully.
- The public registry reported the same SHA-1 and SHA-512 as the tested archive. The SHA-1 was `0396f4a310ffb1971c00bae0633d37b5981f1b0c`.
- `npm run test:package -- --published --serve` installed the exact beta from npm in a fresh app. All 51 typed imports, the production build under `/package-check/` and all three sprite checks passed. The installed README matched the release copy.
- In Chromium, the button and icon loaded individually. Tab and Enter activated the button, the theme override applied, and solid, regular and brand icons rendered. Loading the full library then registered the dialog and table. The only failed request was for the favicon of the test app.
- Firefox and Safari remain unverified.

See the [release notes for users](releases/v0.1.0-beta.0.md) and the [release guide](releasing.md#github-release-notes).
