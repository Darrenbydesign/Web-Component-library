import { expect, test } from '@playwright/test';

import { mountComponent } from './mount-component';
import { tabsToNativeLinks } from './native-tab';

const extendedMarkup = `
  <lw-site-nav label="Documentation" variant="extended">
    <a slot="logo" href="#home" aria-label="Documentation home">LW</a>
    <strong slot="title">Documentation</strong>
    <input slot="secondary" type="search" aria-label="Search documentation">
    <lw-site-nav-item><a href="#overview" aria-current="page">Overview</a></lw-site-nav-item>
    <lw-site-nav-item>
      <span slot="label">Components</span>
      <lw-site-nav-menu slot="submenu">
        <lw-site-nav-item><a href="#buttons">Buttons</a></lw-site-nav-item>
        <lw-site-nav-item><a href="#cards">Cards</a></lw-site-nav-item>
      </lw-site-nav-menu>
    </lw-site-nav-item>
    <lw-site-nav-item><a href="#guides">Guides</a></lw-site-nav-item>
  </lw-site-nav>
`;

const megaMarkup = `
  <lw-site-nav label="Product navigation" variant="mega">
    <a slot="logo" href="#home" aria-label="Product home">PX</a>
    <strong slot="title">Product</strong>
    <button slot="secondary" type="button">Sign in</button>
    <lw-site-nav-item><a href="#overview">Overview</a></lw-site-nav-item>
    <lw-site-nav-item>
      <span slot="label">Explore</span>
      <lw-site-nav-menu slot="submenu">
        <lw-site-nav-column>
          <h2 slot="heading">Foundations</h2>
          <lw-site-nav-item><a href="#color">Color</a></lw-site-nav-item>
          <lw-site-nav-item><a href="#typography">Typography</a></lw-site-nav-item>
        </lw-site-nav-column>
        <lw-site-nav-column>
          <h2 slot="heading">Components</h2>
          <lw-site-nav-item><a href="#actions">Actions</a></lw-site-nav-item>
          <lw-site-nav-item><a href="#navigation">Navigation</a></lw-site-nav-item>
        </lw-site-nav-column>
      </lw-site-nav-menu>
    </lw-site-nav-item>
  </lw-site-nav>
`;

test.describe('lw-site-nav', () => {
  test('uses native navigation semantics and an anchored desktop popover', async ({ page }) => {
    await page.setViewportSize({ width: 1100, height: 800 });
    await mountComponent(page, extendedMarkup, 'lw-site-nav');

    const navigation = page.getByRole('navigation', { name: 'Documentation' });
    const trigger = page.getByRole('button', { name: 'Components' });
    const submenu = page.locator('lw-site-nav-menu');

    await expect(navigation).toBeVisible();
    await expect(page.getByRole('menu')).toHaveCount(0);
    await expect(page.getByRole('menuitem')).toHaveCount(0);
    await expect(page.getByRole('link', { name: 'Overview' })).toHaveAttribute(
      'aria-current',
      'page'
    );
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');

    const layout = await page.locator('lw-site-nav').evaluate((component) => {
      const bar = component.shadowRoot?.querySelector('.navigation-bar') as HTMLElement;
      const panel = component.shadowRoot?.querySelector('.navigation-panel') as HTMLElement;
      return {
        position: getComputedStyle(component).position,
        barBottom: bar.getBoundingClientRect().bottom,
        panelTop: panel.getBoundingClientRect().top
      };
    });
    expect(layout.position).toBe('sticky');
    expect(layout.panelTop).toBeGreaterThanOrEqual(layout.barBottom - 1);

    const tabsToLinks = await tabsToNativeLinks(page);
    await trigger.press('Enter');
    await expect(submenu).toBeVisible();
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    expect(await submenu.evaluate((element) => element.matches(':popover-open'))).toBe(true);

    const triggerBox = await trigger.boundingBox();
    const submenuBox = await submenu.boundingBox();
    expect(triggerBox).not.toBeNull();
    expect(submenuBox).not.toBeNull();
    expect(submenuBox!.y).toBeGreaterThanOrEqual(triggerBox!.y + triggerBox!.height);

    const buttons = page.getByRole('link', { name: 'Buttons' });
    await expect(buttons).not.toHaveAttribute('tabindex');
    if (tabsToLinks) await page.keyboard.press('Tab');
    else await buttons.focus();
    await expect(buttons).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(submenu).toBeHidden();
    await expect(trigger).toBeFocused();

    await page.locator('lw-site-nav').evaluate((component) => component.setAttribute('position', 'static'));
    await expect
      .poll(() =>
        page.locator('lw-site-nav').evaluate((component) => getComputedStyle(component).position)
      )
      .toBe('static');
  });

  test('spans the viewport with responsive semantic mega-menu columns', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await mountComponent(page, megaMarkup, 'lw-site-nav');

    const trigger = page.getByRole('button', { name: 'Explore' });
    const menu = page.locator('lw-site-nav-menu');
    await trigger.click();
    await expect(menu).toBeVisible();

    const metrics = await menu.evaluate((element) => {
      const columns = Array.from(element.querySelectorAll('lw-site-nav-column'));
      const columnRects = columns.map((column) => column.getBoundingClientRect());
      const menuRect = element.getBoundingClientRect();
      const firstColumnLinks = Array.from(columns[0].querySelectorAll('a')).map((link) =>
        link.getBoundingClientRect()
      );
      return {
        menuLeft: menuRect.left,
        menuWidth: menuRect.width,
        columnLefts: columnRects.map((rect) => rect.left),
        linkTops: firstColumnLinks.map((rect) => rect.top)
      };
    });

    expect(metrics.menuLeft).toBeCloseTo(0, 0);
    expect(metrics.menuWidth).toBeCloseTo(1280, 0);
    expect(metrics.columnLefts[1]).toBeGreaterThan(metrics.columnLefts[0]);
    expect(metrics.linkTops[1]).toBeGreaterThan(metrics.linkTops[0]);
    await expect(page.getByRole('heading', { name: 'Foundations' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Components' })).toBeVisible();
  });

  test('reflows the same items into a left drawer with independent disclosures', async ({ page }) => {
    await page.setViewportSize({ width: 1100, height: 800 });
    await mountComponent(
      page,
      `<div data-nav-frame style="inline-size: 40rem;">${megaMarkup}</div>`,
      '[data-nav-frame] lw-site-nav'
    );

    const siteNav = page.locator('lw-site-nav');
    const toggle = page.getByRole('button', { name: 'Open navigation' });
    const panel = siteNav.locator('.navigation-panel');
    const linkCount = await siteNav.locator('a').count();

    await expect(siteNav).toHaveAttribute('data-compact', '');
    await expect(toggle).toBeVisible();
    await expect(page.getByRole('searchbox', { name: 'Search documentation' })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Sign in' })).toBeVisible();

    await toggle.click();
    await expect(siteNav).toHaveAttribute('open', '');
    await expect(panel).toBeVisible();
    expect(await panel.evaluate((element) => element.matches(':popover-open'))).toBe(true);
    expect(await siteNav.locator('a').count()).toBe(linkCount);

    const explore = page.getByRole('button', { name: 'Explore' });
    await explore.click();
    await expect(explore).toHaveAttribute('aria-expanded', 'true');
    await expect(page.getByRole('link', { name: 'Color' })).toBeVisible();
    await expect(siteNav.locator('lw-site-nav-menu')).not.toHaveAttribute('popover');

    const overflow = await page.locator('[data-nav-frame]').evaluate((frame) => ({
      clientWidth: (frame as HTMLElement).clientWidth,
      scrollWidth: (frame as HTMLElement).scrollWidth
    }));
    expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.clientWidth + 1);

    await page.getByRole('link', { name: 'Color' }).click();
    await expect(panel).toBeHidden();
    await expect(siteNav).not.toHaveAttribute('open');
    await expect(page).toHaveURL(/#color$/);

    await page.locator('[data-nav-frame]').evaluate((frame) => {
      (frame as HTMLElement).style.inlineSize = '56.25rem';
    });
    await expect(siteNav).not.toHaveAttribute('data-compact');
    await expect(siteNav.locator('lw-site-nav-menu')).toHaveAttribute('popover', 'auto');
  });

  test('removes drawer motion when reduced motion is requested', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 700, height: 800 });
    await mountComponent(page, extendedMarkup, 'lw-site-nav');

    const duration = await page.locator('lw-site-nav').evaluate((component) => {
      const panel = component.shadowRoot?.querySelector('.navigation-panel') as HTMLElement;
      return getComputedStyle(panel).transitionDuration;
    });

    expect(duration.split(',').every((value) => Number.parseFloat(value) === 0)).toBe(true);
  });
});
