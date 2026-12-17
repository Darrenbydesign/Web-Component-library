import { describe, expect, it, vi } from 'vitest';

import type { LwCard } from '../src/components/card/lw-card/lw-card';
import type { LwCardGroup } from '../src/components/card/lw-card-group/lw-card-group';
import type { LwCardHeader } from '../src/components/card/lw-card-header/lw-card-header';
import type { LwCardMedia } from '../src/components/card/lw-card-media/lw-card-media';
import type { LwButton } from '../src/components/button/lw-button/lw-button';
import type { LwButtonGroup } from '../src/components/button/lw-button-group/lw-button-group';
import type { LwIcon } from '../src/components/icon/lw-icon/lw-icon';
import type { LwLink } from '../src/components/link/lw-link/lw-link';
import type { LwFormControl } from '../src/components/form/lw-form-control/lw-form-control';
import type { LwFormGroup } from '../src/components/form/lw-form-group/lw-form-group';
import type { LwLabel } from '../src/components/form/lw-label/lw-label';
import type { LwMessage } from '../src/components/form/lw-message/lw-message';
import type { LwCheckbox } from '../src/components/form/lw-checkbox/lw-checkbox';
import type { LwRadio } from '../src/components/form/lw-radio/lw-radio';
import type { LwSwitch } from '../src/components/form/lw-switch/lw-switch';
import type { LwSlider } from '../src/components/form/lw-slider/lw-slider';
import type { LwSelect } from '../src/components/form/lw-select/lw-select';
import type { LwTextarea } from '../src/components/form/lw-textarea/lw-textarea';
import type { LwTab } from '../src/components/tabs/lw-tab/lw-tab';
import type { LwTabItem } from '../src/components/tabs/lw-tab-item/lw-tab-item';
import type { LwTabPanel } from '../src/components/tabs/lw-tab-panel/lw-tab-panel';
import type { LwSideNav } from '../src/components/side navigation/lw-side-nav/lw-side-nav';
import type { LwSideNavCategory } from '../src/components/side navigation/lw-side-nav-category/lw-side-nav-category';
import type { LwSideNavItem } from '../src/components/side navigation/lw-side-nav-item/lw-side-nav-item';
import type { LwSideNavList } from '../src/components/side navigation/lw-side-nav-list/lw-side-nav-list';
import type { LwSiteNav } from '../src/components/navigation/lw-site-nav/lw-site-nav';
import type { LwSiteNavItem } from '../src/components/navigation/lw-site-nav-item/lw-site-nav-item';
import type { LwSiteNavMenu } from '../src/components/navigation/lw-site-nav-menu/lw-site-nav-menu';
import type { LwSiteNavColumn } from '../src/components/navigation/lw-site-nav-column/lw-site-nav-column';
import type { LwBreadcrumbItem } from '../src/components/navigation/lw-breadcrumb-item/lw-breadcrumb-item';
import type { LwBreadcrumbs } from '../src/components/navigation/lw-breadcrumbs/lw-breadcrumbs';
import type { LwPagination } from '../src/components/navigation/lw-pagination/lw-pagination';
import type { LwPaginationItem } from '../src/components/navigation/lw-pagination-item/lw-pagination-item';
import type { LwDialog } from '../src/components/dialog/lw-dialog/lw-dialog';
import type { LwTable } from '../src/components/data/lw-table/lw-table';
import type { LwTag } from '../src/components/tag/lw-tag/lw-tag';
import type { LwMenu } from '../src/components/menu/lw-menu/lw-menu';
import type { LwMenuItem } from '../src/components/menu/lw-menu-item/lw-menu-item';
import type { LwInlineAlert } from '../src/components/alert/lw-inline-alert/lw-inline-alert';
import type { LwToast } from '../src/components/toast/lw-toast/lw-toast';
import type { LwToastRegion } from '../src/components/toast/lw-toast-region/lw-toast-region';

const nextFrame = () => new Promise((resolve) => requestAnimationFrame(resolve));

const fixture = async <T extends HTMLElement>(markup: string) => {
  const container = document.createElement('div');
  container.innerHTML = markup;
  const root = container.firstElementChild as T;

  document.body.replaceChildren(root);

  if (root.localName.includes('-')) {
    await customElements.whenDefined(root.localName);
  }

  await nextFrame();
  return root;
};

describe('core components', () => {
  it('registers the planned custom elements', () => {
    [
      'lw-button',
      'lw-button-group',
      'lw-icon',
      'lw-link',
      'lw-card',
      'lw-card-footer',
      'lw-card-group',
      'lw-card-header',
      'lw-card-media',
      'lw-list',
      'lw-list-item',
      'lw-list-media',
      'lw-list-header',
      'lw-list-footer',
      'lw-side-nav',
      'lw-side-nav-category',
      'lw-side-nav-item',
      'lw-side-nav-list',
      'lw-site-nav',
      'lw-site-nav-item',
      'lw-site-nav-menu',
      'lw-site-nav-column',
      'lw-breadcrumbs',
      'lw-breadcrumb-item',
      'lw-pagination',
      'lw-pagination-item',
      'lw-menu',
      'lw-menu-item',
      'lw-tab',
      'lw-tab-item',
      'lw-tab-panel',
      'lw-form-control',
      'lw-form-group',
      'lw-label',
      'lw-message',
      'lw-radio',
      'lw-checkbox',
      'lw-switch',
      'lw-slider',
      'lw-select',
      'lw-textarea',
      'lw-tag',
      'lw-tooltip',
      'lw-alert',
      'lw-inline-alert',
      'lw-toast',
      'lw-toast-region',
      'lw-progress',
      'lw-dialog',
      'lw-table'
    ].forEach((tagName) => expect(customElements.get(tagName)).toBeTruthy());
  });

  it('wires a menu trigger to a native anchored popover', async () => {
    const container = await fixture<HTMLDivElement>(`
      <div>
        <lw-button popovertarget="file-actions">File</lw-button>
        <lw-menu id="file-actions" label="File actions" popover>
          <span slot="menu-title">File actions</span>
          <lw-menu-item>New file</lw-menu-item>
        </lw-menu>
      </div>
    `);
    const menu = container.querySelector<LwMenu>('lw-menu')!;
    const trigger = container.querySelector<LwButton>('lw-button')!;
    await menu.updateComplete;
    await trigger.updateComplete;
    await nextFrame();

    const triggerControl = trigger.controlElement!;

    expect(menu.getAttribute('role')).toBe('menu');
    expect(menu.hasAttribute('popover')).toBe(true);
    expect(menu.querySelector(':scope > lw-menu-item')).toBeTruthy();
    expect(menu.shadowRoot?.querySelector('slot[name="menu-title"]')).toBeTruthy();
    expect(triggerControl.getAttribute('aria-haspopup')).toBe('menu');
    expect(triggerControl.getAttribute('aria-expanded')).toBe('false');
  });

  it('supports icon slots, supporting text, and nested menu composition', async () => {
    const container = await fixture<HTMLDivElement>(`
      <div>
        <lw-button popovertarget="actions-menu">Actions</lw-button>
        <lw-menu id="actions-menu" label="Actions" popover>
          <lw-menu-item>
            <lw-icon slot="leading" name="plus"></lw-icon>
            <lw-button lw-menu-action slot="action">New</lw-button>
            <span slot="supporting-text">Ctrl+N</span>
            <lw-icon slot="trailing" name="arrow-right"></lw-icon>
          </lw-menu-item>
          <lw-menu-item>
            <lw-button lw-menu-action slot="action" popovertarget="share-menu">Share</lw-button>
            <lw-menu id="share-menu" label="Share options" menu-type="submenu">
              <lw-menu-item>Copy link</lw-menu-item>
            </lw-menu>
          </lw-menu-item>
          <lw-menu-item><a slot="action" href="/docs">Documentation</a></lw-menu-item>
          <lw-menu-item><lw-link slot="action" href="/settings">Settings</lw-link></lw-menu-item>
        </lw-menu>
      </div>
    `);
    const menu = container.querySelector<LwMenu>('#actions-menu')!;
    await menu.updateComplete;
    await nextFrame();

    const items = Array.from(menu.querySelectorAll<LwMenuItem>(':scope > lw-menu-item'));
    const submenu = items[1].querySelector<LwMenu>('lw-menu')!;
    const submenuTrigger = items[1].querySelector<LwButton>('[slot="action"]')!;
    const richControl = items[0].querySelector<LwButton>('[slot="action"]')!;
    const nativeLink = items[2].querySelector<HTMLAnchorElement>('[slot="action"]')!;
    const componentLink = items[3].querySelector<LwLink>('[slot="action"]')!;
    await richControl.updateComplete;
    await submenuTrigger.updateComplete;
    await submenu.updateComplete;
    await submenuTrigger.updateComplete;
    await componentLink.updateComplete;
    await nextFrame();

    expect(items[0].shadowRoot?.querySelector('slot[name="leading"]')).toBeTruthy();
    expect(items[0].shadowRoot?.querySelector('slot[name="action"]')).toBeTruthy();
    expect(items[0].shadowRoot?.querySelector('slot[name="supporting-text"]')).toBeTruthy();
    expect(items[0].shadowRoot?.querySelector('slot[name="trailing"]')).toBeTruthy();
    expect(items[0].querySelector('[slot="supporting-text"]')?.textContent).toBe('Ctrl+N');
    expect(richControl.menuAction).toBe(true);
    expect(nativeLink.getAttribute('role')).toBe('menuitem');
    expect(componentLink.controlElement?.getAttribute('role')).toBe('menuitem');
    expect(submenu.menuType).toBe('submenu');
    expect(submenu.hasAttribute('popover')).toBe(true);
    expect(submenuTrigger.popoverTarget).toBe('share-menu');
    expect(submenuTrigger.controlElement?.getAttribute('aria-haspopup')).toBe('menu');
    expect(submenuTrigger.controlElement?.getAttribute('aria-expanded')).toBe('false');
  });

  it('forwards button attributes to the native button', async () => {
    const button = await fixture<LwButton>(`
      <lw-button type="submit" name="save" value="draft" disabled>
        <lw-icon slot="leading-icon" name="plus" size="inherit"></lw-icon>
        Save
        <lw-icon slot="trailing-icon" name="arrow-right" size="inherit"></lw-icon>
      </lw-button>
    `);
    await button.updateComplete;

    const nativeButton = button.shadowRoot?.querySelector('button');

    expect(nativeButton?.type).toBe('submit');
    expect(nativeButton?.name).toBe('save');
    expect(nativeButton?.value).toBe('draft');
    expect(nativeButton?.disabled).toBe(true);
    expect(button.shadowRoot?.querySelector('slot[name="leading-icon"]')).toBeTruthy();
    expect(button.shadowRoot?.querySelector('slot[name="trailing-icon"]')).toBeTruthy();
    expect(button.querySelector('lw-icon[slot="leading-icon"]')).toBeTruthy();
    expect(button.querySelector('lw-icon[slot="trailing-icon"]')).toBeTruthy();
  });

  it('keeps icon-only labels consumer-owned and reflects native toggle state', async () => {
    const button = await fixture<LwButton>(`
      <lw-button icon-only toggle>
        <lw-icon slot="leading-icon" name="heart" size="inherit"></lw-icon>
        <span class="sr-only">Favorite component</span>
      </lw-button>
    `);
    await button.updateComplete;

    const nativeButton = button.controlElement!;

    expect(button.iconOnly).toBe(true);
    expect(button.toggle).toBe(true);
    expect(button.pressed).toBe(false);
    expect(button.querySelector('.sr-only')?.textContent).toBe('Favorite component');
    expect(nativeButton.getAttribute('aria-pressed')).toBe('false');

    nativeButton.click();
    await button.updateComplete;

    expect(button.pressed).toBe(true);
    expect(button.hasAttribute('pressed')).toBe(true);
    expect(nativeButton.getAttribute('aria-pressed')).toBe('true');

    button.disabled = true;
    await button.updateComplete;
    nativeButton.click();
    await button.updateComplete;

    expect(button.pressed).toBe(true);
  });

  it('groups direct buttons with a reflected gap scale and native group semantics', async () => {
    const group = await fixture<LwButtonGroup>(`
      <lw-button-group gap="none" aria-label="Text formatting">
        <lw-button toggle>Bold</lw-button>
        <lw-button toggle pressed>Italic</lw-button>
        <lw-button toggle>Underline</lw-button>
      </lw-button-group>
    `);
    await group.updateComplete;

    expect(group.getAttribute('role')).toBe('group');
    expect(group.getAttribute('aria-label')).toBe('Text formatting');
    expect(group.gap).toBe('none');
    expect(group.shadowRoot?.querySelector('slot')).toBeTruthy();
    expect(group.querySelectorAll(':scope > lw-button')).toHaveLength(3);
    expect(group.querySelector<LwButton>('[pressed]')?.pressed).toBe(true);

    group.gap = 'large';
    await group.updateComplete;

    expect(group.getAttribute('gap')).toBe('large');
  });

  it('coordinates single and multiple button-group selection', async () => {
    const group = await fixture<LwButtonGroup>(`
      <lw-button-group selection="single" aria-label="View">
        <lw-button value="grid" pressed>Grid</lw-button>
        <lw-button value="list">List</lw-button>
        <lw-button value="table">Table</lw-button>
      </lw-button-group>
    `);
    const buttons = Array.from(group.querySelectorAll<LwButton>('lw-button'));
    await Promise.all([group.updateComplete, ...buttons.map((button) => button.updateComplete)]);
    await nextFrame();

    expect(buttons.every((button) => button.toggle)).toBe(true);
    expect(group.values).toEqual(['grid']);
    expect(buttons.map((button) => button.controlElement?.tabIndex)).toEqual([0, 0, 0]);

    const changes = vi.fn();
    group.addEventListener('lw-button-group-change', changes);
    buttons[1].controlElement?.click();
    await Promise.all(buttons.map((button) => button.updateComplete));

    expect(buttons.map((button) => button.pressed)).toEqual([false, true, false]);
    expect(group.values).toEqual(['list']);
    expect(changes).toHaveBeenCalledTimes(1);
    expect((changes.mock.calls[0][0] as CustomEvent).detail.values).toEqual(['list']);

    group.selection = 'multiple';
    await group.updateComplete;
    buttons[2].controlElement?.click();
    await buttons[2].updateComplete;

    expect(group.values).toEqual(['list', 'table']);
  });

  it('renders icon symbols by style and supports accessible labels', async () => {
    const icon = await fixture<LwIcon>('<lw-icon name="github" icon-style="brands" label="GitHub"></lw-icon>');
    await icon.updateComplete;

    const svg = icon.shadowRoot?.querySelector('svg');
    const use = icon.shadowRoot?.querySelector('use');
    expect(icon.iconStyle).toBe('brands');
    expect(icon.size).toBe('medium');
    expect(svg?.getAttribute('role')).toBe('img');
    expect(svg?.getAttribute('aria-label')).toBe('GitHub');
    expect(use?.getAttribute('href')).toContain('/fontawesome-symbols/fa-brands.svg#github');
  });

  it('treats unlabeled icons as decorative', async () => {
    const icon = await fixture<LwIcon>('<lw-icon name="check" size="small"></lw-icon>');
    await icon.updateComplete;

    const svg = icon.shadowRoot?.querySelector('svg');
    const use = icon.shadowRoot?.querySelector('use');

    expect(icon.size).toBe('small');
    expect(svg?.getAttribute('aria-hidden')).toBe('true');
    expect(svg?.hasAttribute('aria-label')).toBe(false);
    expect(use?.getAttribute('href')).toContain('/fontawesome-symbols/fa-solid.svg#check');
  });

  it('allows the icon sprite base path to be overridden', async () => {
    const icon = await fixture<LwIcon>(
      '<lw-icon name="calendar" icon-style="regular" sprite-base-path="/assets/icons"></lw-icon>'
    );
    await icon.updateComplete;

    const use = icon.shadowRoot?.querySelector('use');

    expect(icon.spriteBasePath).toBe('/assets/icons');
    expect(use?.getAttribute('href')).toBe('/assets/icons/fa-regular.svg#calendar');
  });

  it('renders card media slots and reflects orientation controls', async () => {
    const card = await fixture<LwCard>(`
      <lw-card orientation="horizontal" media-position="end">
        <lw-card-header>
          <span slot="overline">Test</span>
          <h3>Card title</h3>
          <p slot="subtitle">Card subtitle</p>
        </lw-card-header>
        <lw-card-media size="large" shape="circle">
          <img src="https://picsum.photos/id/1040/160/160" alt="Placeholder test media" />
        </lw-card-media>
        <p>Card body</p>
        <lw-card-footer>
          <p>Card footer</p>
        </lw-card-footer>
      </lw-card>
    `);
    await card.updateComplete;
    await nextFrame();

    expect(card.orientation).toBe('horizontal');
    expect(card.mediaPosition).toBe('end');
    expect(card.shadowRoot?.querySelector('.card-body')).toBeTruthy();
    expect(card.shadowRoot?.querySelector('header')).toBeFalsy();
    expect(card.shadowRoot?.querySelector('footer')).toBeFalsy();
    expect(card.querySelector('lw-card-header')).toBeTruthy();
    expect(card.querySelector('lw-card-media')).toBeTruthy();
    expect(card.querySelector('lw-card-footer')).toBeTruthy();
  });

  it('renders semantic card header and card group subcomponents', async () => {
    const group = await fixture<LwCardGroup>(`
      <lw-card-group label="Cards">
        <lw-card>
          <lw-card-header>
            <span slot="overline">Type</span>
            <h3>Semantic card</h3>
            <p slot="subtitle">Header subcomponent</p>
          </lw-card-header>
          <p>Card body</p>
          <lw-card-footer>
            <p>Footer subcomponent</p>
          </lw-card-footer>
        </lw-card>
      </lw-card-group>
    `);
    await group.updateComplete;
    await nextFrame();

    const header = group.querySelector<LwCardHeader>('lw-card-header');
    const footer = group.querySelector('lw-card-footer');

    expect(group.getAttribute('role')).toBe('group');
    expect(header?.shadowRoot?.querySelector('header')).toBeTruthy();
    expect(header?.querySelector('h3')?.textContent).toBe('Semantic card');
    expect(header?.querySelector('[slot="overline"]')?.textContent).toBe('Type');
    expect(header?.querySelector('[slot="subtitle"]')?.textContent).toBe('Header subcomponent');
    expect(footer?.shadowRoot?.querySelector('footer')).toBeTruthy();
    expect(footer?.textContent).toContain('Footer subcomponent');
  });

  it('provides a controlled card media subcomponent', async () => {
    const media = await fixture<LwCardMedia>(`
      <lw-card-media size="small" shape="circle">
        <img src="https://picsum.photos/id/1025/80/80" alt="Placeholder test media" loading="lazy" />
      </lw-card-media>
    `);
    await media.updateComplete;

    const slottedImage = media.querySelector('img');

    expect(media.size).toBe('small');
    expect(media.shape).toBe('circle');
    expect(media.getAttribute('role')).toBe('figure');
    expect(media.getAttribute('aria-label')).toBe('Card media');
    expect(media.shadowRoot?.querySelector('slot')).toBeTruthy();
    expect(media.shadowRoot?.querySelector('img')).toBeFalsy();
    expect(slottedImage?.getAttribute('src')).toBe('https://picsum.photos/id/1025/80/80');
    expect(slottedImage?.getAttribute('alt')).toBe('Placeholder test media');
    expect(slottedImage?.getAttribute('loading')).toBe('lazy');
  });

  it('keeps video and iframe media attributes on slotted light DOM children', async () => {
    const media = await fixture<LwCardMedia>(`
      <lw-card-media size="full" shape="rounded">
        <video controls poster="https://picsum.photos/id/1039/320/180">
          <source src="demo-video.mp4" type="video/mp4" />
        </video>
        <iframe src="https://example.com/embed" title="Embedded media preview"></iframe>
      </lw-card-media>
    `);
    await media.updateComplete;

    const slottedVideo = media.querySelector('video');
    const slottedIframe = media.querySelector('iframe');

    expect(media.shadowRoot?.querySelector('video')).toBeFalsy();
    expect(media.shadowRoot?.querySelector('iframe')).toBeFalsy();
    expect(slottedVideo?.hasAttribute('controls')).toBe(true);
    expect(slottedVideo?.getAttribute('poster')).toBe('https://picsum.photos/id/1039/320/180');
    expect(slottedIframe?.getAttribute('src')).toBe('https://example.com/embed');
    expect(slottedIframe?.getAttribute('title')).toBe('Embedded media preview');
  });

  it('renders list subcomponent props and anatomy', async () => {
    const list = await fixture<HTMLElement>(`
      <lw-list label="Application rows">
        <lw-list-item>
          <lw-list-media>
            <span aria-hidden="true">LW</span>
          </lw-list-media>
          <lw-list-header>
            <span slot="overline">Type</span>
            <h3>Application row</h3>
            <p slot="subtitle">With slotted content</p>
          </lw-list-header>
          <p>Body content</p>
          <lw-list-footer>
            <p>Footer note</p>
          </lw-list-footer>
          <lw-button slot="actions">Open</lw-button>
        </lw-list-item>
      </lw-list>
    `);
    await nextFrame();

    const item = list.querySelector('lw-list-item');
    const media = list.querySelector('lw-list-media');
    const header = list.querySelector('lw-list-header');
    const footer = list.querySelector('lw-list-footer');

    expect(list.getAttribute('role')).toBe('list');
    expect(list.getAttribute('aria-label')).toBe('Application rows');
    expect(item?.getAttribute('role')).toBe('listitem');
    expect(media?.getAttribute('slot')).toBe('media');
    expect(media?.textContent).toContain('LW');
    expect(header?.getAttribute('slot')).toBe('header');
    expect(header?.querySelector('h3')?.textContent).toBe('Application row');
    expect(header?.querySelector('[slot="overline"]')?.textContent).toBe('Type');
    expect(header?.querySelector('[slot="subtitle"]')?.textContent).toBe('With slotted content');
    expect(footer?.getAttribute('slot')).toBe('footer');
    expect(footer?.textContent).toContain('Footer note');
  });

  it('renders a labelled side navigation landmark with consumer-owned links', async () => {
    const sideNav = await fixture<LwSideNav>(`
      <lw-side-nav label="Account settings">
        <h2 slot="header">Settings</h2>
        <lw-side-nav-item collapsible>
          <button type="button">Account</button>
          <lw-side-nav-list>
            <lw-side-nav-item><a href="/profile">Profile</a></lw-side-nav-item>
            <lw-side-nav-item><a href="/security" aria-current="page">Security</a></lw-side-nav-item>
          </lw-side-nav-list>
        </lw-side-nav-item>
        <lw-side-nav-item><a href="/notifications">Notifications</a></lw-side-nav-item>
      </lw-side-nav>
    `);
    await sideNav.updateComplete;
    await nextFrame();

    const nestedList = sideNav.querySelector<LwSideNavList>('lw-side-nav-item > lw-side-nav-list');
    const items = Array.from(sideNav.querySelectorAll<LwSideNavItem>('lw-side-nav-item'));
    const disclosure = items[0].querySelector<HTMLButtonElement>('button:not([slot])');
    const currentLink = sideNav.querySelector<HTMLAnchorElement>('a[aria-current="page"]');

    expect(sideNav.getAttribute('role')).toBe('navigation');
    expect(sideNav.getAttribute('aria-label')).toBe('Account settings');
    expect(nestedList?.getAttribute('role')).toBe('list');
    expect(nestedList?.getAttribute('slot')).toBe('list');
    expect(items).toHaveLength(4);
    expect(items[0].hasAttribute('role')).toBe(false);
    expect(items.slice(1, 3).every((item) => item.getAttribute('role') === 'listitem')).toBe(true);
    expect(items[0].hasAttribute('data-current-parent')).toBe(true);
    expect(items[0].expanded).toBe(true);
    expect(disclosure?.getAttribute('aria-expanded')).toBe('true');
    expect(currentLink?.getAttribute('href')).toBe('/security');
    expect(currentLink?.getAttribute('aria-current')).toBe('page');
    expect(items[2].shadowRoot?.querySelector('a')).toBeFalsy();

    disclosure?.click();
    await items[0].updateComplete;

    expect(items[0].expanded).toBe(false);
    expect(disclosure?.getAttribute('aria-expanded')).toBe('false');
  });

  it('supports footer and sub-category presentation variants without changing composition', async () => {
    const sideNav = await fixture<LwSideNav>(`
      <lw-side-nav label="Project navigation" footer-variant="sticky" sublist-variant="grouped">
        <lw-side-nav-category>Foundation category</lw-side-nav-category>
        <lw-side-nav-item><a href="/overview">Overview</a></lw-side-nav-item>
        <lw-side-nav-item collapsible expanded>
          <button type="button">Tokens</button>
          <lw-side-nav-list>
            <lw-side-nav-item><a href="/tokens/color">Color</a></lw-side-nav-item>
            <lw-side-nav-item><a href="/tokens/spacing">Spacing</a></lw-side-nav-item>
          </lw-side-nav-list>
        </lw-side-nav-item>
        <p slot="footer">Version 0.1</p>
      </lw-side-nav>
    `);
    await sideNav.updateComplete;
    await nextFrame();

    const footerSlot = sideNav.shadowRoot?.querySelector<HTMLSlotElement>('slot[name="footer"]');
    const category = sideNav.querySelector<LwSideNavCategory>('lw-side-nav-category');
    const nestedList = sideNav.querySelector<LwSideNavList>('lw-side-nav-item > lw-side-nav-list');

    expect(sideNav.footerVariant).toBe('sticky');
    expect(sideNav.sublistVariant).toBe('grouped');
    expect(footerSlot?.assignedElements()).toHaveLength(1);
    expect(category?.hasAttribute('role')).toBe(false);
    expect(category?.textContent).toContain('Foundation category');
    expect(nestedList?.getAttribute('role')).toBe('list');
    expect(nestedList?.getAttribute('slot')).toBe('list');
    expect(sideNav.querySelector('[slot="footer"]')?.textContent).toContain('Version 0.1');
  });

  it('supports side-nav item supporting text and action slots', async () => {
    const item = await fixture<LwSideNavItem>(`
      <lw-side-nav-item>
        <button slot="leading-action" type="button" aria-label="Favorite tokens">★</button>
        <a href="/tokens">Design tokens</a>
        <span slot="supporting-text">Components</span>
        <button slot="trailing-action" type="button" aria-label="More token actions">⋯</button>
      </lw-side-nav-item>
    `);
    await item.updateComplete;
    await nextFrame();

    const supportingTextSlot = item.shadowRoot?.querySelector<HTMLSlotElement>('slot[name="supporting-text"]');

    expect(item.querySelector('[slot="leading-action"]')?.getAttribute('aria-label')).toBe('Favorite tokens');
    expect(item.querySelector('[slot="trailing-action"]')?.getAttribute('aria-label')).toBe('More token actions');
    expect(supportingTextSlot?.assignedElements()[0]?.textContent).toBe('Components');
  });

  it('composes a labelled site navigation from consumer-owned links and disclosures', async () => {
    const siteNav = await fixture<LwSiteNav>(`
      <lw-site-nav label="Documentation" variant="extended">
        <a slot="logo" href="/" aria-label="Documentation home">LW</a>
        <strong slot="title">Documentation</strong>
        <label slot="secondary">Search <input type="search"></label>
        <lw-site-nav-item><a href="/overview" aria-current="page">Overview</a></lw-site-nav-item>
        <lw-site-nav-item>
          <span slot="label">Components</span>
          <lw-site-nav-menu slot="submenu">
            <lw-site-nav-item><a href="/buttons">Buttons</a></lw-site-nav-item>
            <lw-site-nav-item><a href="/cards">Cards</a></lw-site-nav-item>
          </lw-site-nav-menu>
        </lw-site-nav-item>
      </lw-site-nav>
    `);
    await siteNav.updateComplete;
    await nextFrame();

    const items = Array.from(siteNav.querySelectorAll<LwSiteNavItem>('lw-site-nav-item'));
    const menu = siteNav.querySelector<LwSiteNavMenu>('lw-site-nav-menu')!;
    const disclosure = items[1].shadowRoot?.querySelector('button');
    const landmark = siteNav.shadowRoot?.querySelector('nav');

    expect(siteNav.variant).toBe('extended');
    expect(siteNav.position).toBe('sticky');
    expect(siteNav.open).toBe(false);
    expect(landmark?.getAttribute('aria-label')).toBe('Documentation');
    expect(siteNav.shadowRoot?.querySelector('slot[name="logo"]')).toBeTruthy();
    expect(siteNav.shadowRoot?.querySelector('slot[name="title"]')).toBeTruthy();
    expect(siteNav.shadowRoot?.querySelector('slot[name="secondary"]')).toBeTruthy();
    expect(items.every((item) => item.getAttribute('role') === 'listitem')).toBe(true);
    expect(menu.hasAttribute('popover')).toBe(true);
    expect(menu.hasAttribute('role')).toBe(false);
    expect(disclosure?.getAttribute('aria-controls')).toBe(menu.id);
    expect(disclosure?.getAttribute('aria-expanded')).toBe('false');
    expect(siteNav.querySelector('a[aria-current="page"]')?.textContent).toBe('Overview');
  });

  it('uses the same site-nav items in a controllable compact drawer with independent disclosures', async () => {
    let resizeCallback: ResizeObserverCallback | undefined;
    class MockResizeObserver {
      constructor(callback: ResizeObserverCallback) {
        resizeCallback = callback;
      }
      observe(target: Element) {
        resizeCallback?.(
          [{ target, contentRect: { width: 640 } } as unknown as ResizeObserverEntry],
          this as unknown as ResizeObserver
        );
      }
      disconnect() {}
      unobserve() {}
    }
    vi.stubGlobal('ResizeObserver', MockResizeObserver);

    try {
      const siteNav = await fixture<LwSiteNav>(`
        <lw-site-nav variant="mega">
          <span slot="title">Library</span>
          <lw-site-nav-item>
            <span slot="label">Products</span>
            <lw-site-nav-menu slot="submenu">
              <lw-site-nav-column>
                <h2 slot="heading">Design</h2>
                <lw-site-nav-item><a href="/tokens">Tokens</a></lw-site-nav-item>
              </lw-site-nav-column>
            </lw-site-nav-menu>
          </lw-site-nav-item>
          <lw-site-nav-item>
            <span slot="label">Resources</span>
            <lw-site-nav-menu slot="submenu">
              <lw-site-nav-column>
                <h2 slot="heading">Learn</h2>
                <lw-site-nav-item><a href="/guides">Guides</a></lw-site-nav-item>
              </lw-site-nav-column>
            </lw-site-nav-menu>
          </lw-site-nav-item>
        </lw-site-nav>
      `);
      await siteNav.updateComplete;
      await nextFrame();

      const events: boolean[] = [];
      siteNav.addEventListener('lw-site-nav-open-change', (event) => {
        events.push((event as CustomEvent<{ open: boolean }>).detail.open);
      });

      const topLevelItems = Array.from(
        siteNav.querySelectorAll<LwSiteNavItem>(':scope > lw-site-nav-item')
      );
      const menus = Array.from(siteNav.querySelectorAll<LwSiteNavMenu>('lw-site-nav-menu'));

      expect(siteNav.isCompact).toBe(true);
      expect(siteNav.hasAttribute('data-compact')).toBe(true);
      expect(menus.every((menu) => !menu.hasAttribute('popover'))).toBe(true);

      siteNav.show();
      await siteNav.updateComplete;
      expect(siteNav.open).toBe(true);
      expect(events).toEqual([true]);

      topLevelItems[0].shadowRoot?.querySelector('button')?.click();
      topLevelItems[1].shadowRoot?.querySelector('button')?.click();
      await Promise.all(topLevelItems.map((item) => item.updateComplete));

      expect(topLevelItems.every((item) => item.expanded)).toBe(true);
      expect(menus.every((menu) => menu.hasAttribute('expanded'))).toBe(true);

      siteNav.hide();
      await siteNav.updateComplete;
      expect(siteNav.open).toBe(false);
      expect(topLevelItems.every((item) => !item.expanded)).toBe(true);
      expect(events).toEqual([true, false]);

      resizeCallback?.(
        [{ target: siteNav, contentRect: { width: 900 } } as unknown as ResizeObserverEntry],
        {} as ResizeObserver
      );
      await siteNav.updateComplete;
      await nextFrame();

      expect(siteNav.isCompact).toBe(false);
      expect(menus.every((menu) => menu.hasAttribute('popover'))).toBe(true);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('renders semantic mega-menu columns with vertical lists', async () => {
    const siteNav = await fixture<LwSiteNav>(`
      <lw-site-nav variant="mega">
        <span slot="title">Library</span>
        <lw-site-nav-item>
          <span slot="label">Explore</span>
          <lw-site-nav-menu slot="submenu">
            <lw-site-nav-column>
              <h2 slot="heading">Foundations</h2>
              <lw-site-nav-item><a href="/color">Color</a></lw-site-nav-item>
              <lw-site-nav-item><a href="/type">Typography</a></lw-site-nav-item>
            </lw-site-nav-column>
          </lw-site-nav-menu>
        </lw-site-nav-item>
      </lw-site-nav>
    `);
    await siteNav.updateComplete;
    await nextFrame();

    const menu = siteNav.querySelector<LwSiteNavMenu>('lw-site-nav-menu')!;
    const column = siteNav.querySelector<LwSiteNavColumn>('lw-site-nav-column')!;
    await menu.updateComplete;
    await column.updateComplete;

    expect(menu.getAttribute('data-presentation')).toBe('mega');
    expect(menu.shadowRoot?.querySelector('[part="columns"]')).toBeTruthy();
    expect(column.shadowRoot?.querySelector('section')).toBeTruthy();
    expect(column.shadowRoot?.querySelector('ul')?.getAttribute('role')).toBe('list');
    expect(column.querySelector('[slot="heading"]')?.textContent).toBe('Foundations');
  });
});

describe('status and feedback components', () => {
  it('uses native button semantics only for actionable tags', async () => {
    const tag = await fixture<HTMLElement>('<lw-tag state="success">Ready</lw-tag>');
    expect(tag.shadowRoot?.querySelector('span')).toBeTruthy();
    expect(tag.shadowRoot?.querySelector('button')).toBeFalsy();
    const action = await fixture<HTMLElement>('<lw-tag actionable>Filter</lw-tag>');
    expect(action.shadowRoot?.querySelector('button')?.type).toBe('button');
  });

  it('exposes pressed state when an actionable tag is used as a toggle filter', async () => {
    const tag = await fixture<LwTag>('<lw-tag actionable toggle>Ready</lw-tag>');
    await tag.updateComplete;

    expect(tag.controlElement?.getAttribute('aria-pressed')).toBe('false');
    tag.controlElement?.click();
    await tag.updateComplete;

    expect(tag.pressed).toBe(true);
    expect(tag.hasAttribute('pressed')).toBe(true);
    expect(tag.controlElement?.getAttribute('aria-pressed')).toBe('true');
  });

  it('coordinates native table context without replacing consumer-owned semantics', async () => {
    const table = await fixture<LwTable>(`
      <lw-table striped responsive density="compact">
        <table>
          <caption>Release inventory</caption>
          <thead>
            <tr>
              <th scope="col"><button data-lw-table-sort>Component</button></th>
              <th scope="col" data-type="number"><button data-lw-table-sort>Tests</button></th>
              <th scope="col" data-type="actions">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr><th scope="row">Beta</th><td>12</td><td><button>Open</button></td></tr>
            <tr><th scope="row">Alpha</th><td data-label="Verified tests">4</td><td><button>Open</button></td></tr>
          </tbody>
        </table>
      </lw-table>
    `);
    await table.updateComplete;
    await nextFrame();

    const nativeTable = table.querySelector<HTMLTableElement>(':scope > table')!;
    const firstRow = nativeTable.tBodies[0].rows[0];

    expect(table.shadowRoot).toBeNull();
    expect(table.tableElement).toBe(nativeTable);
    expect(nativeTable.caption?.textContent).toBe('Release inventory');
    expect(nativeTable.getAttribute('role')).toBe('table');
    expect(nativeTable.caption?.getAttribute('role')).toBe('caption');
    expect(nativeTable.tHead?.getAttribute('role')).toBe('rowgroup');
    expect(firstRow.getAttribute('role')).toBe('row');
    expect(firstRow.cells[0].getAttribute('role')).toBe('rowheader');
    expect(firstRow.cells[1].getAttribute('role')).toBe('cell');
    expect(firstRow.cells[0].dataset.label).toBe('Component');
    expect(firstRow.cells[1].dataset.type).toBe('number');
    expect(firstRow.cells[2].dataset.type).toBe('actions');
    expect(nativeTable.tBodies[0].rows[1].cells[1].dataset.label).toBe('Verified tests');
    expect(document.head.querySelector('style[data-lw-table-styles]')).toBeTruthy();
  });

  it('treats data table presentation as a variant without enabling data behaviors implicitly', async () => {
    const table = await fixture<LwTable>(`
      <lw-table variant="data">
        <table>
          <thead><tr><th scope="col">Component</th></tr></thead>
          <tbody><tr><th scope="row">Button</th></tr></tbody>
        </table>
      </lw-table>
    `);
    await table.updateComplete;

    expect(table.variant).toBe('data');
    expect(table.sortable).toBe(false);
    expect(table.filterable).toBe(false);
    expect(table.selection).toBe('none');
    expect(table.requestSort(0)).toBe(false);
  });

  it('exposes controlled sort and filter requests without mutating consumer data', async () => {
    const table = await fixture<LwTable>(`
      <lw-table variant="data" sortable filterable>
        <input data-lw-table-filter />
        <lw-tag
          actionable
          toggle
          data-lw-table-filter
          data-filter-key="status"
          data-filter-value="ready"
        >Ready</lw-tag>
        <table>
          <thead>
            <tr>
              <th scope="col"><button data-lw-table-sort data-sort-key="component">Component</button></th>
              <th scope="col" data-type="number"><button data-lw-table-sort data-sort-key="tests">Tests</button></th>
            </tr>
          </thead>
          <tbody>
            <tr><th scope="row">Beta</th><td>12</td></tr>
            <tr><th scope="row">Alpha</th><td>4</td></tr>
            <tr><th scope="row">Gamma</th><td>8</td></tr>
          </tbody>
        </table>
      </lw-table>
    `);
    await table.updateComplete;
    await nextFrame();

    const sortListener = vi.fn();
    const filterListener = vi.fn();
    table.addEventListener('lw-table-sort-request', sortListener);
    table.addEventListener('lw-table-filter-request', filterListener);

    table.querySelectorAll<HTMLButtonElement>('[data-lw-table-sort]')[1].click();
    const body = table.tableElement!.tBodies[0];

    expect([...body.rows].map((row) => row.cells[0].textContent)).toEqual(['Beta', 'Alpha', 'Gamma']);
    expect(table.tableElement!.tHead!.rows[0].cells[1].getAttribute('aria-sort')).toBe('ascending');
    expect(sortListener).toHaveBeenCalledOnce();
    expect((sortListener.mock.calls[0][0] as CustomEvent).detail).toMatchObject({
      column: 1,
      key: 'tests',
      direction: 'ascending'
    });

    const filter = table.querySelector<HTMLInputElement>('[data-lw-table-filter]')!;
    filter.value = 'gamma';
    filter.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    await table.updateComplete;

    expect([...body.rows].every((row) => !row.hidden)).toBe(true);
    expect(table.filter).toBe('gamma');
    expect(filterListener).toHaveBeenCalledOnce();
    expect((filterListener.mock.calls[0][0] as CustomEvent).detail).toMatchObject({
      key: 'query',
      query: 'gamma',
      control: filter
    });

    const tagFilter = table.querySelector<LwTag>('lw-tag[data-lw-table-filter]')!;
    tagFilter.controlElement?.click();
    await tagFilter.updateComplete;

    expect(table.filter).toBe('ready');
    expect(filterListener).toHaveBeenCalledTimes(2);
    expect((filterListener.mock.calls[1][0] as CustomEvent).detail).toMatchObject({
      key: 'status',
      query: 'ready',
      control: tagFilter
    });
  });

  it('coordinates native multi-select controls and selection state', async () => {
    const table = await fixture<LwTable>(`
      <lw-table variant="data" selection="multiple">
        <div data-lw-table-toolbar><output data-lw-table-selection-status>0 selected</output></div>
        <table>
          <thead><tr><th data-type="selection"><input type="checkbox" data-lw-table-select-all /></th><th>Component</th></tr></thead>
          <tbody>
            <tr><td><input type="checkbox" data-lw-table-select-row value="alpha" /></td><th scope="row">Alpha</th></tr>
            <tr><td><input type="checkbox" data-lw-table-select-row value="beta" /></td><th scope="row">Beta</th></tr>
          </tbody>
        </table>
      </lw-table>
    `);
    await table.updateComplete;
    await nextFrame();

    const listener = vi.fn();
    table.addEventListener('lw-table-selection-change', listener);
    const selectAll = table.querySelector<HTMLInputElement>('[data-lw-table-select-all]')!;
    const rowControls = [...table.querySelectorAll<HTMLInputElement>('[data-lw-table-select-row]')];

    rowControls[0].checked = true;
    rowControls[0].dispatchEvent(new Event('change', { bubbles: true, composed: true }));

    expect(selectAll.indeterminate).toBe(true);
    expect(table.tableElement!.tBodies[0].rows[0].hasAttribute('data-lw-table-selected')).toBe(true);
    expect(table.querySelector('[data-lw-table-selection-status]')?.textContent).toBe('1 selected');
    expect((listener.mock.calls[0][0] as CustomEvent).detail).toMatchObject({
      source: 'row',
      selectedValues: ['alpha']
    });

    selectAll.checked = true;
    selectAll.dispatchEvent(new Event('change', { bubbles: true, composed: true }));

    expect(rowControls.every((control) => control.checked)).toBe(true);
    expect(selectAll.indeterminate).toBe(false);
    expect(table.querySelector('[data-lw-table-selection-status]')?.textContent).toBe('2 selected');
    expect((listener.mock.calls[1][0] as CustomEvent).detail).toMatchObject({
      source: 'all',
      selectedValues: ['alpha', 'beta']
    });
  });

  it('supports compact badge presentation without adding implicit roles', async () => {
    const badge = await fixture<HTMLElement>('<lw-tag variant="badge" state="info">7</lw-tag>');
    expect(badge.getAttribute('variant')).toBe('badge');
    expect(badge.shadowRoot?.querySelector('span')).toBeTruthy();
    expect(badge.shadowRoot?.querySelector('[role]')).toBeFalsy();
  });

  it('connects tooltips to consumer-owned triggers', async () => {
    const tooltip = await fixture<HTMLElement>('<lw-tooltip content="Helpful detail" placement="inline-end"><button slot="tooltip-trigger">Help</button></lw-tooltip>');
    await nextFrame();
    const trigger = tooltip.querySelector('button') as HTMLButtonElement;
    const bubble = tooltip.shadowRoot?.querySelector('[role="tooltip"]') as HTMLElement;
    const description = document.getElementById(trigger.getAttribute('aria-describedby')!);
    expect(description?.textContent).toBe('Helpful detail');
    expect(bubble.getAttribute('popover')).toBe('manual');
    expect(bubble.style.getPropertyValue('position-anchor')).toContain('--lw-tooltip');
    trigger.dispatchEvent(new FocusEvent('focusin', { bubbles: true, composed: true }));
    await nextFrame();
    expect(tooltip.hasAttribute('open')).toBe(true);
    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, composed: true }));
    await nextFrame();
    expect(tooltip.hasAttribute('open')).toBe(false);
  });

  it('supports alert structure, urgency, and dismissal', async () => {
    const alert = await fixture<HTMLElement>('<lw-alert state="error" dismissible><button slot="alert-trigger">Show alert</button><strong slot="header">Could not save</strong><span>Try again.</span><button slot="actions">Retry</button></lw-alert>');
    await nextFrame();
    const listener = vi.fn();
    alert.addEventListener('lw-alert-dismiss', listener);
    const alertPopover = alert.shadowRoot?.querySelector('section') as HTMLElement;
    expect(alertPopover.getAttribute('role')).toBe('alert');
    expect(alertPopover.getAttribute('popover')).toBe('manual');
    expect(alertPopover.style.getPropertyValue('position-anchor')).toContain('--lw-alert');
    const alertTrigger = alert.querySelector<HTMLButtonElement>('[slot="alert-trigger"]');
    expect(alertTrigger?.popoverTargetElement).toBe(alertPopover);
    expect(alertTrigger?.popoverTargetAction).toBe('toggle');
    (alert.shadowRoot?.querySelector('.dismiss') as HTMLButtonElement).click();
    await nextFrame();
    expect(alert.hasAttribute('dismissed')).toBe(true);
    expect(listener).toHaveBeenCalledOnce();
  });

  it('keeps inline alerts persistent with consumer-owned structure', async () => {
    const alert = await fixture<LwInlineAlert>(`
      <lw-inline-alert state="warning" dismissible>
        <strong slot="header">Review required</strong>
        Confirm the changes.
        <button slot="actions">Review</button>
      </lw-inline-alert>
    `);
    await alert.updateComplete;
    await nextFrame();

    const dismissListener = vi.fn();
    alert.addEventListener('lw-inline-alert-dismiss', dismissListener);

    expect(alert.shadowRoot?.querySelector('section')?.getAttribute('role')).toBe('alert');
    expect(alert.shadowRoot?.querySelector('section')?.getAttribute('aria-atomic')).toBe('true');
    expect(alert.querySelector('[slot="header"]')?.textContent).toBe('Review required');
    expect(alert.querySelector('[slot="actions"]')?.textContent).toBe('Review');

    (alert.shadowRoot?.querySelector('.dismiss') as HTMLButtonElement).click();
    await alert.updateComplete;

    expect(alert.dismissed).toBe(true);
    expect(dismissListener).toHaveBeenCalledOnce();
  });

  it('stacks labelled toasts and reports why a toast closed', async () => {
    const region = await fixture<LwToastRegion>(`
      <lw-toast-region aria-label="Notifications" placement="block-start-inline-end">
        <lw-toast state="success" open>
          Changes saved.
          <button slot="actions">Undo</button>
        </lw-toast>
      </lw-toast-region>
    `);
    const toast = region.querySelector<LwToast>('lw-toast')!;
    await Promise.all([region.updateComplete, toast.updateComplete]);
    await nextFrame();

    const closeListener = vi.fn();
    toast.addEventListener('lw-toast-close', closeListener);

    expect(region.getAttribute('role')).toBe('region');
    expect(region.getAttribute('aria-label')).toBe('Notifications');
    expect(toast.shadowRoot?.querySelector('section')?.getAttribute('role')).toBe('status');
    expect(toast.shadowRoot?.querySelector('.actions')?.hasAttribute('hidden')).toBe(false);

    (toast.shadowRoot?.querySelector('.dismiss') as HTMLButtonElement).click();
    await toast.updateComplete;

    expect(toast.open).toBe(false);
    expect(closeListener).toHaveBeenCalledOnce();
    expect(closeListener.mock.calls[0][0].detail).toEqual({ reason: 'dismiss' });
  });

  it('enforces the minimum toast reading time', async () => {
    const toast = await fixture<LwToast>('<lw-toast timeout="1">Changes saved.</lw-toast>');
    await toast.updateComplete;

    vi.useFakeTimers();
    try {
      toast.show();
      await toast.updateComplete;

      vi.advanceTimersByTime(5999);
      expect(toast.open).toBe(true);

      vi.advanceTimersByTime(1);
      await toast.updateComplete;
      expect(toast.open).toBe(false);
    } finally {
      vi.useRealTimers();
    }
  });

  it('uses native progress for indeterminate and metered states', async () => {
    const busy = await fixture<HTMLElement>('<lw-progress label="Loading"></lw-progress>');
    expect(busy.shadowRoot?.querySelector('progress')?.hasAttribute('value')).toBe(false);
    const metered = await fixture<HTMLElement>('<lw-progress mode="metered" value="40" max="80" label="Upload"></lw-progress>');
    const progress = metered.shadowRoot?.querySelector('progress') as HTMLProgressElement;
    expect(progress.value).toBe(40);
    expect(progress.max).toBe(80);
    expect(metered.shadowRoot?.textContent).toContain('50%');
  });
});

describe('tabs', () => {
  it('selects matching panels and emits change events', async () => {
    const tabs = await fixture<LwTab>(`
      <lw-tab>
        <lw-tab-item panel="one" selected>One</lw-tab-item>
        <lw-tab-item panel="two">Two</lw-tab-item>
        <lw-tab-panel name="one">One panel</lw-tab-panel>
        <lw-tab-panel name="two">Two panel</lw-tab-panel>
      </lw-tab>
    `);
    const listener = vi.fn();
    tabs.addEventListener('lw-tab-change', listener);
    await nextFrame();

    const tabItems = Array.from(tabs.querySelectorAll('lw-tab-item'));
    const panels = Array.from(tabs.querySelectorAll('lw-tab-panel'));

    tabItems[1].click();
    await nextFrame();

    expect(tabItems[1].selected).toBe(true);
    expect(panels[1].selected).toBe(true);
    expect(panels[0].selected).toBe(false);
    expect(listener).toHaveBeenCalled();
  });

  it('wires tabs to panels with roving focus semantics', async () => {
    const tabs = await fixture<LwTab>(`
      <lw-tab>
        <lw-tab-item panel="one" selected>One</lw-tab-item>
        <lw-tab-item panel="two">Two</lw-tab-item>
        <lw-tab-panel name="one">One panel</lw-tab-panel>
        <lw-tab-panel name="two">Two panel</lw-tab-panel>
      </lw-tab>
    `);
    await nextFrame();

    const tabItems = Array.from(tabs.querySelectorAll<LwTabItem>('lw-tab-item'));
    const panels = Array.from(tabs.querySelectorAll<LwTabPanel>('lw-tab-panel'));

    expect(tabItems[0].getAttribute('role')).toBe('tab');
    expect(tabItems[0].getAttribute('tabindex')).toBe('0');
    expect(tabItems[1].getAttribute('tabindex')).toBe('-1');
    expect(tabItems[0].getAttribute('aria-controls')).toBe(panels[0].id);
    expect(panels[0].getAttribute('role')).toBe('tabpanel');
    expect(panels[0].getAttribute('aria-labelledby')).toBe(tabItems[0].id);

    tabItems[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, composed: true }));
    await nextFrame();

    expect(tabItems[0].getAttribute('tabindex')).toBe('-1');
    expect(tabItems[1].getAttribute('tabindex')).toBe('0');
    expect(tabItems[1].getAttribute('aria-selected')).toBe('true');
    expect(panels[1].hidden).toBe(false);
    expect(panels[0].hidden).toBe(true);
  });

  it('skips disabled tabs during keyboard navigation', async () => {
    const tabs = await fixture<LwTab>(`
      <lw-tab>
        <lw-tab-item panel="one" selected>One</lw-tab-item>
        <lw-tab-item panel="two" disabled>Two</lw-tab-item>
        <lw-tab-item panel="three">Three</lw-tab-item>
        <lw-tab-panel name="one">One panel</lw-tab-panel>
        <lw-tab-panel name="two">Two panel</lw-tab-panel>
        <lw-tab-panel name="three">Three panel</lw-tab-panel>
      </lw-tab>
    `);
    await nextFrame();

    const tabItems = Array.from(tabs.querySelectorAll<LwTabItem>('lw-tab-item'));

    tabItems[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, composed: true }));
    await nextFrame();

    expect(tabItems[1].selected).toBe(false);
    expect(tabItems[1].getAttribute('aria-disabled')).toBe('true');
    expect(tabItems[2].selected).toBe(true);
  });

  it('ignores nested tab items when selecting parent tabs', async () => {
    const tabs = await fixture<LwTab>(`
      <lw-tab>
        <lw-tab-item panel="parent-one" selected>Parent one</lw-tab-item>
        <lw-tab-item panel="parent-two">Parent two</lw-tab-item>
        <lw-tab-panel name="parent-one">
          <lw-tab>
            <lw-tab-item panel="child-one" selected>Child one</lw-tab-item>
            <lw-tab-item panel="child-two">Child two</lw-tab-item>
            <lw-tab-panel name="child-one">Child one panel</lw-tab-panel>
            <lw-tab-panel name="child-two">Child two panel</lw-tab-panel>
          </lw-tab>
        </lw-tab-panel>
        <lw-tab-panel name="parent-two">Parent two panel</lw-tab-panel>
      </lw-tab>
    `);
    await nextFrame();

    const parentTabs = Array.from(tabs.children).filter((child) => child.localName === 'lw-tab-item') as HTMLElement[];
    const childTab = tabs.querySelector('lw-tab-panel lw-tab lw-tab-item[panel="child-two"]') as HTMLElement;

    childTab.click();
    await nextFrame();

    expect(parentTabs[0]).toHaveProperty('selected', true);
    expect(parentTabs[1]).toHaveProperty('selected', false);
  });
});

describe('form controls', () => {
  it('coordinates slotted options through an internal native select', async () => {
    const group = await fixture<LwFormGroup>(`
      <lw-form-group for="channel">
        <lw-label>Release channel</lw-label>
        <lw-select id="channel" name="channel" required>
          <option value="">Choose a channel</option>
          <optgroup label="Available channels">
            <option value="stable">Stable</option>
            <option value="preview">Preview</option>
          </optgroup>
        </lw-select>
        <lw-message>Choose one channel.</lw-message>
      </lw-form-group>
    `);
    const wrapper = group.querySelector<LwSelect>('lw-select')!;
    await Promise.all([group.updateComplete, wrapper.updateComplete]);
    await nextFrame();

    const select = wrapper.shadowRoot?.querySelector('select')!;
    const label = group.querySelector<LwLabel>('lw-label')!;
    const message = group.querySelector<LwMessage>('lw-message')!;

    expect(select.id).toBeTruthy();
    expect(label.slot).toBe('label');
    expect(message.slot).toBe('message');
    expect(label.htmlFor).toBe(wrapper.id);
    expect(label.id).toBeTruthy();
    expect(message.id).toBeTruthy();
    expect(wrapper.hasAttribute('aria-labelledby')).toBe(false);
    expect(wrapper.getAttribute('aria-describedby')).toBe(message.id);
    expect(select.getAttribute('aria-label')).toBe('Release channel');
    expect(select.getAttribute('aria-description')).toBe('Choose one channel.');
    expect(select.querySelector('optgroup')?.label).toBe('Available channels');
    expect(Array.from(select.options, (option) => option.value)).toEqual(['', 'stable', 'preview']);
    expect(wrapper.options).toHaveLength(3);

    select.value = 'preview';
    select.dispatchEvent(new Event('change', { bubbles: true }));

    expect(wrapper.value).toBe('preview');
    expect(wrapper.selectedOptions[0].value).toBe('preview');
    expect(wrapper.hasAttribute('data-invalid')).toBe(false);
  });

  it('delegates value, focus, and required validity to the internal select', async () => {
    const group = await fixture<LwFormGroup>(`
      <lw-form-group for="density">
        <lw-label>Density</lw-label>
        <lw-select id="density" name="density" required>
          <option value="">Choose density</option>
          <option value="compact">Compact</option>
        </lw-select>
        <lw-message>Choose one value.</lw-message>
      </lw-form-group>
    `);
    const wrapper = group.querySelector<LwSelect>('lw-select')!;
    await Promise.all([group.updateComplete, wrapper.updateComplete]);
    await nextFrame();

    const select = wrapper.shadowRoot?.querySelector('select')!;
    expect(select.required).toBe(true);
    expect(select.checkValidity()).toBe(false);

    wrapper.focus();
    expect(wrapper.shadowRoot?.activeElement).toBe(select);

    wrapper.value = 'compact';
    expect(select.value).toBe('compact');
    expect(wrapper.selectedOptions[0].value).toBe('compact');
    expect(wrapper.hasAttribute('data-invalid')).toBe(false);
  });

  it('builds the platform customizable-select anatomy from rich slotted options', async () => {
    const group = await fixture<LwFormGroup>(`
      <lw-form-group for="custom-channel">
        <lw-label>Release channel</lw-label>
        <lw-select id="custom-channel" name="channel" customizable>
          <option value="stable" selected>
            <span part="option-icon" data-picker-only>✓</span>
            <span part="option-label">Stable</span>
          </option>
          <option value="preview">
            <span part="option-icon" data-picker-only>◐</span>
            <span part="option-label">Preview</span>
          </option>
        </lw-select>
      </lw-form-group>
    `);
    const wrapper = group.querySelector<LwSelect>('lw-select')!;
    await Promise.all([group.updateComplete, wrapper.updateComplete]);
    await nextFrame();

    const select = wrapper.shadowRoot?.querySelector('select')!;
    expect(select.classList.contains('customizable')).toBe(true);
    expect(select.firstElementChild?.localName).toBe('button');
    expect(select.querySelector('selectedcontent')).toBeTruthy();
    expect(select.querySelector('option [part="option-icon"]')?.textContent).toBe('✓');
    expect(select.querySelector('option')?.getAttribute('part')).toContain('option');
  });

  it('reuses modular label and message anatomy with a text form control', async () => {
    const group = await fixture<LwFormGroup>(`
      <lw-form-group for="email-address">
        <lw-label>Email address</lw-label>
        <lw-form-control id="email-address" name="email" type="email"></lw-form-control>
        <lw-message>Use your work email.</lw-message>
      </lw-form-group>
    `);
    const wrapper = group.querySelector<LwFormControl>('lw-form-control')!;
    const label = group.querySelector<LwLabel>('lw-label')!;
    const message = group.querySelector<LwMessage>('lw-message')!;
    await Promise.all([group.updateComplete, wrapper.updateComplete]);
    await nextFrame();

    const input = wrapper.shadowRoot?.querySelector('input')!;

    expect(label.htmlFor).toBe(wrapper.id);
    expect(wrapper.hasAttribute('aria-labelledby')).toBe(false);
    expect(wrapper.getAttribute('aria-describedby')).toBe(message.id);
    expect(input.getAttribute('aria-label')).toBe('Email address');
    expect(input.getAttribute('aria-description')).toBe('Use your work email.');
  });

  it('coordinates native slotted labels and messages without wrapper elements', async () => {
    const group = await fixture<LwFormGroup>(`
      <lw-form-group for="native-email">
        <label slot="label">Native email</label>
        <lw-form-control id="native-email" type="email"></lw-form-control>
        <small slot="message">Use a valid address.</small>
      </lw-form-group>
    `);
    const control = group.querySelector<LwFormControl>('lw-form-control')!;
    const label = group.querySelector('label')!;
    const message = group.querySelector('small')!;
    await Promise.all([group.updateComplete, control.updateComplete]);
    await nextFrame();

    const input = control.shadowRoot?.querySelector('input')!;
    expect(label.htmlFor).toBe(control.id);
    expect(control.getAttribute('aria-describedby')).toBe(message.id);
    expect(input.getAttribute('aria-label')).toBe('Native email');
    expect(input.getAttribute('aria-description')).toBe('Use a valid address.');
    expect(group.shadowRoot?.querySelectorAll('div')).toHaveLength(0);

    label.click();
    expect(control.shadowRoot?.activeElement).toBe(input);
  });

  it('stacks grouped controls vertically by default', async () => {
    const group = await fixture<LwFormGroup>(`
      <lw-form-group label="Options">
        <lw-checkbox label="One"></lw-checkbox>
        <lw-checkbox label="Two"></lw-checkbox>
      </lw-form-group>
    `);
    await group.updateComplete;

    const controls = group.shadowRoot?.querySelector('fieldset > slot:not([name])');

    expect(group.orientation).toBe('vertical');
    expect(group.getAttribute('orientation')).toBe('vertical');
    expect(controls).toBeTruthy();
  });

  it('supports horizontal grouped controls as an explicit escape hatch', async () => {
    const group = await fixture<LwFormGroup>(`
      <lw-form-group orientation="horizontal" label="Inline options">
        <lw-radio label="One"></lw-radio>
        <lw-radio label="Two"></lw-radio>
      </lw-form-group>
    `);
    await group.updateComplete;

    const controls = group.shadowRoot?.querySelector('fieldset > slot:not([name])');

    expect(group.orientation).toBe('horizontal');
    expect(controls).toBeTruthy();
  });

  it('keeps form-control value in sync with the native input', async () => {
    const control = await fixture<LwFormControl>('<lw-form-control name="query" type="search"></lw-form-control>');
    await control.updateComplete;
    const input = control.shadowRoot?.querySelector('input') as HTMLInputElement;

    input.value = 'tokens';
    input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    await control.updateComplete;

    expect(control.value).toBe('tokens');
  });

  it('passes supported date and time input types through to the native input', async () => {
    for (const type of ['date', 'datetime-local', 'month', 'time', 'week'] as const) {
      const control = await fixture<LwFormControl>(`<lw-form-control type="${type}"></lw-form-control>`);
      await control.updateComplete;

      const input = control.shadowRoot?.querySelector('input') as HTMLInputElement;

      expect(input.type).toBe(type);
    }
  });

  it('provides a dedicated slider component for range input behavior', async () => {
    const group = await fixture<LwFormGroup>(`
      <lw-form-group for="intensity">
        <lw-label>Intensity</lw-label>
        <lw-slider id="intensity" name="intensity" value="40" min="0" max="100" step="5"></lw-slider>
        <lw-message>Choose an intensity.</lw-message>
      </lw-form-group>
    `);
    const slider = group.querySelector<LwSlider>('lw-slider')!;
    const message = group.querySelector<LwMessage>('lw-message')!;
    await Promise.all([group.updateComplete, slider.updateComplete]);
    await nextFrame();

    const input = slider.shadowRoot?.querySelector('input') as HTMLInputElement;
    const output = slider.shadowRoot?.querySelector('output') as HTMLOutputElement;

    expect(input.type).toBe('range');
    expect(input.name).toBe('intensity');
    expect(input.value).toBe('40');
    expect(input.min).toBe('0');
    expect(input.max).toBe('100');
    expect(input.step).toBe('5');
    expect(slider.getAttribute('aria-describedby')).toBe(message.id);
    expect(input.getAttribute('aria-label')).toBe('Intensity');
    expect(input.getAttribute('aria-description')).toBe('Choose an intensity.');
    expect(output.value).toBe('40');

    input.value = '65';
    input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    await slider.updateComplete;

    expect(slider.value).toBe('65');
    expect(output.value).toBe('65');
  });

  it('exposes form-control messages and invalid state to the native input', async () => {
    const group = await fixture<LwFormGroup>(`
      <lw-form-group for="required-email">
        <lw-label>Email</lw-label>
        <lw-form-control id="required-email" name="email" required></lw-form-control>
        <lw-message>Email is required</lw-message>
      </lw-form-group>
    `);
    const control = group.querySelector<LwFormControl>('lw-form-control')!;
    const message = group.querySelector<LwMessage>('lw-message')!;
    await Promise.all([group.updateComplete, control.updateComplete]);
    await nextFrame();

    const input = control.shadowRoot?.querySelector('input') as HTMLInputElement;

    expect(input.id).toBeTruthy();
    expect(message.id).toBeTruthy();
    expect(control.getAttribute('aria-describedby')).toBe(message.id);
    expect(input.getAttribute('aria-description')).toBe('Email is required');
    expect(input.getAttribute('aria-invalid')).toBe('true');
  });

  it('describes grouped controls from property and slotted descriptions', async () => {
    const group = await fixture<LwFormGroup>(`
      <lw-form-group label="Notifications" description="Choose the channels to use.">
        <lw-checkbox label="Email"></lw-checkbox>
      </lw-form-group>
    `);
    await group.updateComplete;

    const fieldset = group.shadowRoot?.querySelector('fieldset');
    const description = group.shadowRoot?.querySelector('slot[name="description"]') as HTMLElement;

    expect(fieldset?.getAttribute('aria-describedby')).toBe(description.id);

    const slottedGroup = await fixture<LwFormGroup>(`
      <lw-form-group label="Channels">
        <p slot="description">Pick at least one channel.</p>
        <lw-checkbox label="Email"></lw-checkbox>
      </lw-form-group>
    `);
    await slottedGroup.updateComplete;
    await slottedGroup.updateComplete;

    const slottedFieldset = slottedGroup.shadowRoot?.querySelector('fieldset');
    const slottedDescription = slottedGroup.shadowRoot?.querySelector('slot[name="description"]') as HTMLElement;

    expect(slottedFieldset?.getAttribute('aria-describedby')).toBe(slottedDescription.id);
  });

  it('syncs checkbox, radio, and switch checked state from native controls', async () => {
    const checkbox = await fixture<LwCheckbox>('<lw-checkbox label="Updates"></lw-checkbox>');
    const checkboxInput = checkbox.shadowRoot?.querySelector('input') as HTMLInputElement;
    checkboxInput.checked = true;
    checkboxInput.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
    await checkbox.updateComplete;

    expect(checkbox.checked).toBe(true);

    document.body.innerHTML = `
      <lw-radio name="density" value="compact" checked></lw-radio>
      <lw-radio name="density" value="comfortable"></lw-radio>
    `;
    await nextFrame();
    const radios = Array.from(document.querySelectorAll<LwRadio>('lw-radio'));
    const secondInput = radios[1].shadowRoot?.querySelector('input') as HTMLInputElement;
    secondInput.checked = true;
    secondInput.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
    await nextFrame();

    expect(radios[0].checked).toBe(false);
    expect(radios[1].checked).toBe(true);

    const toggle = await fixture<LwSwitch>('<lw-switch label="Preview"></lw-switch>');
    const switchInput = toggle.shadowRoot?.querySelector('input') as HTMLInputElement;
    switchInput.checked = true;
    switchInput.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
    await toggle.updateComplete;

    expect(toggle.checked).toBe(true);
    expect(switchInput.getAttribute('role')).toBe('switch');
  });

  it('passes file and color input options through to native inputs', async () => {
    const file = await fixture<LwFormControl>(
      '<lw-form-control type="file" accept="image/*" multiple></lw-form-control>',
    );
    const fileInput = file.shadowRoot?.querySelector('input') as HTMLInputElement;
    expect(fileInput.type).toBe('file');
    expect(fileInput.accept).toBe('image/*');
    expect(fileInput.multiple).toBe(true);
    expect(fileInput.value).toBe('');

    const color = await fixture<LwFormControl>('<lw-form-control type="color"></lw-form-control>');
    const colorInput = color.shadowRoot?.querySelector('input') as HTMLInputElement;
    expect(colorInput.type).toBe('color');
    expect(colorInput.value).toBe('#000000');
  });

  it('activates file and color inputs once when their modular labels are selected', async () => {
    for (const type of ['file', 'color'] as const) {
      const group = await fixture<LwFormGroup>(`
        <lw-form-group for="${type}-control">
          <lw-label>${type} control</lw-label>
          <lw-form-control id="${type}-control" type="${type}"></lw-form-control>
        </lw-form-group>
      `);
      const control = group.querySelector<LwFormControl>('lw-form-control')!;
      const label = group.querySelector<LwLabel>('lw-label')!;
      await Promise.all([group.updateComplete, control.updateComplete, label.updateComplete]);
      await nextFrame();

      const input = control.shadowRoot?.querySelector('input') as HTMLInputElement;
      const activation = vi.fn();
      input.addEventListener('click', activation);
      label.shadowRoot?.querySelector('label')?.click();

      expect(activation).toHaveBeenCalledTimes(1);
      expect(control.shadowRoot?.activeElement).toBe(input);
    }
  });

  it('composes breadcrumbs as a labelled ordered list and manages the current item', async () => {
    const breadcrumbs = await fixture<LwBreadcrumbs>(`
      <lw-breadcrumbs label="Project location">
        <lw-breadcrumb-item><a href="/projects">Projects</a></lw-breadcrumb-item>
        <lw-breadcrumb-item current><span>Component library</span></lw-breadcrumb-item>
      </lw-breadcrumbs>
    `);
    const items = Array.from(breadcrumbs.querySelectorAll<LwBreadcrumbItem>('lw-breadcrumb-item'));
    await Promise.all([breadcrumbs.updateComplete, ...items.map((item) => item.updateComplete)]);

    expect(breadcrumbs.shadowRoot?.querySelector('nav')?.getAttribute('aria-label')).toBe('Project location');
    expect(breadcrumbs.shadowRoot?.querySelector('ol')).toBeTruthy();
    expect(items.every((item) => item.getAttribute('role') === 'listitem')).toBe(true);
    expect(items[1].querySelector('span')?.getAttribute('aria-current')).toBe('page');
  });

  it('composes pagination from native actions and manages current and disabled state', async () => {
    const pagination = await fixture<LwPagination>(`
      <lw-pagination label="Search results">
        <lw-pagination-item disabled><a href="?page=1">Previous</a></lw-pagination-item>
        <lw-pagination-item current><a href="?page=1">1</a></lw-pagination-item>
        <lw-pagination-item optional><a href="?page=2">2</a></lw-pagination-item>
      </lw-pagination>
    `);
    const items = Array.from(pagination.querySelectorAll<LwPaginationItem>('lw-pagination-item'));
    await Promise.all([pagination.updateComplete, ...items.map((item) => item.updateComplete)]);

    expect(pagination.shadowRoot?.querySelector('nav')?.getAttribute('aria-label')).toBe('Search results');
    expect(pagination.shadowRoot?.querySelector('ol')).toBeTruthy();
    expect(items.every((item) => item.getAttribute('role') === 'listitem')).toBe(true);
    expect(items[0].querySelector('a')?.getAttribute('aria-disabled')).toBe('true');
    expect(items[0].querySelector('a')?.getAttribute('tabindex')).toBe('-1');
    expect(items[1].querySelector('a')?.getAttribute('aria-current')).toBe('page');

    const disabledAction = vi.fn();
    const previousLink = items[0].querySelector('a')!;
    previousLink.addEventListener('click', disabledAction);
    expect(previousLink.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))).toBe(false);
    expect(disabledAction).not.toHaveBeenCalled();
  });

  it('derives the dialog name from consumer-owned heading content', async () => {
    const dialog = await fixture<LwDialog>(`
      <lw-dialog>
        <h2 slot="heading">Delete component?</h2>
        <p>This action cannot be undone.</p>
        <button slot="actions" data-dialog-close>Cancel</button>
      </lw-dialog>
    `);
    await dialog.updateComplete;
    await nextFrame();

    const nativeDialog = dialog.shadowRoot?.querySelector('dialog');
    expect(nativeDialog?.getAttribute('aria-label')).toBe('Delete component?');
    expect(dialog.shadowRoot?.querySelector('slot[name="heading"]')).toBeTruthy();
    expect(dialog.shadowRoot?.querySelector('slot[name="actions"]')).toBeTruthy();
  });

  it('coordinates textarea value, form context, and native constraints', async () => {
    const group = await fixture<LwFormGroup>(`
      <lw-form-group for="notes">
        <lw-label>Release notes</lw-label>
        <lw-textarea id="notes" name="notes" rows="6" minlength="4" maxlength="80" required></lw-textarea>
        <lw-message>Enter at least four characters.</lw-message>
      </lw-form-group>
    `);
    const textarea = group.querySelector<LwTextarea>('lw-textarea')!;
    await Promise.all([group.updateComplete, textarea.updateComplete]);
    await nextFrame();

    const control = textarea.shadowRoot?.querySelector('textarea') as HTMLTextAreaElement;
    expect(control.getAttribute('aria-label')).toBe('Release notes');
    expect(control.getAttribute('aria-description')).toBe('Enter at least four characters.');
    expect(control.rows).toBe(6);
    expect(control.minLength).toBe(4);
    expect(control.maxLength).toBe(80);

    control.value = 'Ready for review';
    control.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    await textarea.updateComplete;
    expect(textarea.value).toBe('Ready for review');
  });

  it('mirrors a consumer-owned datalist into a text input shadow boundary', async () => {
    const container = await fixture<HTMLDivElement>(`
      <div>
        <lw-form-group for="framework">
          <lw-label>Framework</lw-label>
          <lw-form-control id="framework" name="framework" type="text" list="framework-options">
            <datalist id="framework-options">
              <option value="Lit">Lit</option>
              <option value="FAST">FAST</option>
              <option value="Stencil">Stencil</option>
            </datalist>
          </lw-form-control>
          <lw-message>Choose a suggestion or enter another framework.</lw-message>
        </lw-form-group>
      </div>
    `);
    const controlHost = container.querySelector<LwFormControl>('lw-form-control')!;
    await controlHost.updateComplete;
    await nextFrame();

    const control = controlHost.shadowRoot?.querySelector('input') as HTMLInputElement;
    const mirroredList = controlHost.shadowRoot?.querySelector('datalist');
    expect(control.getAttribute('list')).toBe(mirroredList?.id);
    expect(control.getAttribute('aria-label')).toBe('Framework');
    expect(control.getAttribute('aria-description')).toBe('Choose a suggestion or enter another framework.');
    expect(mirroredList?.querySelectorAll('option')).toHaveLength(3);

    controlHost.querySelector<HTMLDataListElement>('#framework-options')!
      .append(new Option('Vanilla Web Components', 'Vanilla Web Components'));
    await nextFrame();
    await controlHost.updateComplete;
    expect(controlHost.shadowRoot?.querySelectorAll('datalist option')).toHaveLength(4);
  });
});
