# Lightwave Web Components

A Lit and TypeScript component library with the `lw-` prefix. Consumers own their content and application logic; components provide reusable styling, layout, and interaction.

This is a preview release of `lightwave-web-components`. Install the `next` distribution tag to try the components; public APIs may change before a stable release.

## Install and use

Install the preview:

```sh
npm install lightwave-web-components@next
```

Import the components your page uses in client-side JavaScript:

```js
import 'lightwave-web-components/components/button/lw-button';
import 'lightwave-web-components/components/icon/lw-icon';
```

```html
<lw-button variant="filled">Save changes</lw-button>
```

Imports register their custom elements and include their styles. No global stylesheet is required. Import each child component used in a composition. To register the entire library, use `import 'lightwave-web-components'`.

Classes and TypeScript declarations are available from the same paths:

```ts
import { LwButton } from 'lightwave-web-components/components/button/lw-button';
const button: LwButton = document.createElement('lw-button');
button.addEventListener('click', () => console.log('Save requested'));
```

This package provides ES modules for browser applications using a bundler such as Vite. CommonJS/UMD and server-side component rendering are not supported. Load the components on the client in server-rendered applications.

## Content, attributes, and events

Write meaningful content in light DOM. Set attributes for configuration; use JavaScript properties for values that are not strings. Boolean attributes such as `disabled` are true when present: remove the attribute to enable the control.

```html
<lw-button variant="outline" disabled>Save changes</lw-button>
<lw-button>
  <span slot="leading-icon" aria-hidden="true">+</span>
  Add item
</lw-button>
```

Listen for native events where documented. Coordinating components may emit custom events; for example, `lw-button-group-change` exposes the selected values through `event.detail.values`.

See the [component guides](https://github.com/Darrenbydesign/Web-Component-library/tree/HEAD/docs/components) for attributes, properties, slots, events, and consumer responsibilities. Browse the [LightWave Components website](https://lightwavecomponents.com/components/) for interactive examples and API tables. Run `npm run dev` for the local component demo. The library generates `website/data/api.json` for each release tag. Documentation and browser coverage are still being completed before release.

## Styling and themes

Components include reference, system, and component CSS tokens. Override tokens on the custom element or through a selector matching it. Set `color-scheme` on a containing page or region to choose the inherited theme.

```css
:root { color-scheme: light dark; }

lw-button {
  --lw-comp-button-filled-container-background-default: #24563e;
  --lw-comp-button-filled-label-color-default: white;
}
```

For the full token hierarchy, see [the token source](https://github.com/Darrenbydesign/Web-Component-library/blob/HEAD/src/styles/tokens.css). Keep accessible contrast and visible focus when customizing colors.

## Icons in a bundled application

The package ships Font Awesome SVG sprites. Copy them into your app's public assets and set `sprite-base-path` to their served directory. Do not depend on a bundler preserving the original location of the icon JavaScript.

Example `scripts/copy-lightwave-icons.mjs` in the consuming app (Node.js 22 or newer):

```js
import { copyFile, mkdir } from 'node:fs/promises';

const destination = new URL('../public/lightwave-icons/', import.meta.url);
await mkdir(destination, { recursive: true });
for (const file of ['fa-solid.svg', 'fa-regular.svg', 'fa-brands.svg', 'LICENSE.txt']) {
  await copyFile(
    new URL(import.meta.resolve(`lightwave-web-components/icons/${file}`)),
    new URL(file, destination)
  );
}
```

Run the copy script before your app's development server or production build. In Vite, include the deployment base when assigning the path:

```js
import 'lightwave-web-components/components/icon/lw-icon';

const icon = document.querySelector('lw-icon');
icon.spriteBasePath = `${import.meta.env.BASE_URL}lightwave-icons`;
```

```html
<lw-icon name="check" label="Saved"></lw-icon>
```

For an app deployed at `/my-app/`, the resulting directory is `/my-app/lightwave-icons`. Serve sprites from the same origin as the page. Set the path on each icon or through your application's shared rendering helper. Omit `label` for decorative icons; `icon-style` selects `solid` (default), `regular`, or `brands`.

When serving the installed ES modules without relocating them, the default sprite URL points to the adjacent packaged sprite folder. The explicit path above is the supported approach when bundling.

## Browser requirements

Use browsers with Custom Elements, Shadow DOM, adopted stylesheets, and the native APIs used by the chosen components. Menus and feedback surfaces use the Popover API; dialogs use native `<dialog>`; form controls use form-associated custom elements; layout uses modern CSS including container queries and anchor positioning where needed. The library does not install polyfills.

The browser suite runs on Playwright’s Chromium, Firefox and WebKit builds. Test on the Safari and iOS versions you support as well. To run one engine, use `npm run test:e2e -- --project=firefox`.

## Development and release

```sh
npm ci
npx playwright install chromium firefox webkit
npm test
npm run test:e2e
npm run build
npm run check:package
npm run test:package
```

`npm pack` rebuilds the library and checks the archive through `prepack`. `npm publish` also runs unit, browser, and documentation checks through `prepublishOnly`. See [the release guide](https://github.com/Darrenbydesign/Web-Component-library/blob/HEAD/docs/releasing.md) for the full process.

## License

Library code is MIT licensed; see [LICENSE](LICENSE). Bundled Font Awesome SVG icons retain their CC BY 4.0 license and attribution; see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
