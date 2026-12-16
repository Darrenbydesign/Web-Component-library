import { expect, test } from '@playwright/test';
import { mountComponent } from './mount-component';

test('reordering breadcrumbs restores current state without replacing an authored value', async ({ page }) => {
  await mountComponent(page, `
    <lw-breadcrumbs>
      <lw-breadcrumb-item current><a href="#here">Here</a></lw-breadcrumb-item>
      <lw-breadcrumb-item current><a href="#step" aria-current="step">Step</a></lw-breadcrumb-item>
    </lw-breadcrumbs>`, 'lw-breadcrumbs');
  const here = page.getByRole('link', { name: 'Here' });
  await expect(here).toHaveAttribute('aria-current', 'page');
  await page.locator('lw-breadcrumbs').evaluate(nav => nav.append(...Array.from(nav.children).reverse()));
  await expect(here).toHaveAttribute('aria-current', 'page');
  await expect(page.getByRole('link', { name: 'Step' })).toHaveAttribute('aria-current', 'step');
});

test('releasing links preserves edits made while navigation items managed them', async ({ page }) => {
  await mountComponent(page, `
    <lw-breadcrumb-item current><a href="#crumb">Crumb</a></lw-breadcrumb-item>
    <lw-pagination-item current disabled><a href="#page">Page</a></lw-pagination-item>
    <div id="outside"></div>`, 'lw-pagination-item');
  const crumb = page.getByRole('link', { name: 'Crumb' });
  const link = page.getByRole('link', { name: 'Page' });
  await expect(crumb).toHaveAttribute('aria-current', 'page');
  await expect(link).toHaveAttribute('tabindex', '-1');
  await page.evaluate(() => {
    const outside = document.querySelector('#outside')!;
    for (const action of document.querySelectorAll('lw-breadcrumb-item a, lw-pagination-item a')) {
      action.setAttribute('aria-current', 'step');
      action.setAttribute('tabindex', '0');
      outside.append(action);
    }
  });
  await expect(crumb).toHaveAttribute('aria-current', 'step');
  await expect(link).toHaveAttribute('aria-current', 'step');
  await expect(link).toHaveAttribute('tabindex', '0');
  await expect(link).not.toHaveAttribute('aria-disabled');
});

test('removing the selected tab keeps the next enabled choice reachable and hides orphan panels', async ({ page }) => {
  await mountComponent(page, `
    <button>Before</button>
    <lw-tab>
      <lw-tab-item panel="a" selected>Alpha</lw-tab-item>
      <lw-tab-item panel="b" disabled>Beta</lw-tab-item>
      <lw-tab-item panel="c">Gamma</lw-tab-item>
      <lw-tab-panel name="a">First</lw-tab-panel>
      <lw-tab-panel name="b">Second</lw-tab-panel>
      <lw-tab-panel name="c" id="custom-panel" tabindex="-1">Third</lw-tab-panel>
    </lw-tab>`, 'lw-tab');
  await page.getByRole('tab', { name: 'Alpha' }).evaluate(tab => tab.remove());
  const gamma = page.getByRole('tab', { name: 'Gamma' });
  await expect(gamma).toHaveAttribute('aria-selected', 'true');
  await expect(gamma).toHaveAttribute('aria-controls', 'custom-panel');
  await expect(page.locator('#custom-panel')).toHaveAttribute('tabindex', '-1');
  await expect(page.locator('[name="a"]')).not.toHaveAttribute('aria-labelledby');
  await page.getByRole('button', { name: 'Before' }).focus();
  await page.keyboard.press('Tab');
  await expect(gamma).toBeFocused();
  await gamma.evaluate(tab => tab.setAttribute('disabled', ''));
  await expect(page.getByRole('tabpanel')).toHaveCount(0);
});

test('dynamically inserted tabs get unique relationships that survive reordering', async ({ page }) => {
  await mountComponent(page, `
    <lw-tab>
      <lw-tab-item panel="a">Alpha</lw-tab-item>
      <lw-tab-panel name="a" id="details">First</lw-tab-panel>
    </lw-tab>`, 'lw-tab');
  const container = page.locator('lw-tab');
  await container.evaluate(el => el.insertAdjacentHTML('afterbegin', `
    <lw-tab-item panel="b">Beta</lw-tab-item>
    <lw-tab-panel name="b">Second</lw-tab-panel>`));
  const beta = page.getByRole('tab', { name: 'Beta' });
  await beta.click();
  const id = await beta.getAttribute('id');
  expect(id).toBeTruthy();
  await expect(page.getByRole('tab', { name: 'Alpha' })).not.toHaveAttribute('id', id!);
  await expect(page.getByRole('tabpanel')).toHaveAttribute('aria-labelledby', id!);
  await container.evaluate(el => el.append(el.firstElementChild!));
  await expect(beta).toHaveAttribute('id', id!);
  await page.getByRole('tab', { name: 'Alpha' }).click();
  await expect(page.getByRole('tab', { name: 'Alpha' })).toHaveAttribute('aria-controls', 'details');
});

test('a replaced menu action keeps its keyboard entry point and releases the old control', async ({ page }) => {
  await mountComponent(page, `
    <button id="start">Before</button>
    <lw-menu popover>
      <lw-menu-item><button slot="action">First</button></lw-menu-item>
      <lw-menu-item><lw-button slot="action" role="group">Second</lw-button></lw-menu-item>
    </lw-menu>
    <div id="outside"></div>`, 'lw-menu');
  const menu = page.locator('lw-menu');
  await menu.evaluate(el => (el as HTMLElement).showPopover());
  await expect(page.getByRole('menuitem', { name: 'First' })).toBeFocused();
  await menu.evaluate(el => {
    const first = el.querySelector('button')!;
    const second = el.querySelector('lw-button')!;
    first.replaceWith(Object.assign(document.createElement('button'), { slot: 'action', textContent: 'New' }));
    document.querySelector('#outside')!.append(first, second);
    first.removeAttribute('slot');
    second.removeAttribute('slot');
  });
  await expect(page.getByRole('menuitem', { name: 'New' })).toHaveAttribute('tabindex', '0');
  await menu.evaluate(el => (el as HTMLElement).hidePopover());
  await page.locator('#start').focus();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'First' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Second' })).toBeFocused();
  await expect(page.locator('lw-button')).toHaveAttribute('role', 'group');
});

test('site navigation reconnects with closed menus and observes both resize directions', async ({ page }) => {
  await mountComponent(page, `
    <lw-site-nav style="display:block;width:940px">
      <lw-site-nav-item>
        <span slot="label">Products</span>
        <lw-site-nav-menu slot="submenu">
          <lw-site-nav-item><a href="#">Items</a></lw-site-nav-item>
        </lw-site-nav-menu>
      </lw-site-nav-item>
    </lw-site-nav>`, 'lw-site-nav');
  const nav = page.locator('lw-site-nav');
  const products = page.getByRole('button', { name: 'Products' });
  await products.click();
  await expect(products).toHaveAttribute('aria-expanded', 'true');
  await nav.evaluate(el => el.parentElement!.append(el));
  await expect(products).toHaveAttribute('aria-expanded', 'false');
  await nav.evaluate(el => (el as HTMLElement).style.width = '320px');
  const toggle = page.getByRole('button', { name: 'Open navigation' });
  await toggle.click();
  await expect(products).toBeVisible();
  await nav.evaluate(el => el.parentElement!.append(el));
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(products).toBeHidden();
  await toggle.click();
  await expect(products).toBeVisible();
  await nav.evaluate(el => (el as HTMLElement).style.width = '940px');
  await expect(toggle).toBeHidden();
  await expect(products).toBeVisible();
});
