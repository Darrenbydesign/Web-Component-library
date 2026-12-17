import { expect, test } from '@playwright/test';

import { mountComponent } from './mount-component';

test('opens an anchored menu and navigates its items with the keyboard', async ({ page }) => {
  await mountComponent(
    page,
    `
      <button popovertarget="document-actions">Actions</button>
      <lw-menu id="document-actions" label="Document actions" popover>
        <span slot="menu-title">Document actions</span>
        <lw-menu-item>Rename</lw-menu-item>
        <lw-menu-item>
          <lw-button lw-menu-action slot="action">Duplicate</lw-button>
          <span slot="supporting-text">Ctrl+D</span>
        </lw-menu-item>
        <lw-menu-item disabled>Delete</lw-menu-item>
      </lw-menu>
    `,
    '[data-component-fixture] > lw-menu'
  );

  const trigger = page.getByRole('button', { name: 'Actions' });
  await trigger.press('Enter');

  const menu = page.getByRole('menu', { name: 'Document actions' });
  await expect(menu).toBeVisible();
  await expect(menu).toHaveJSProperty('popover', 'auto');
  expect(await menu.evaluate((element) => element.matches(':popover-open'))).toBe(true);

  const triggerBox = await trigger.boundingBox();
  const menuBox = await menu.boundingBox();
  expect(triggerBox).not.toBeNull();
  expect(menuBox).not.toBeNull();
  expect(menuBox!.y).toBeGreaterThanOrEqual(triggerBox!.y + triggerBox!.height);

  await expect(page.getByRole('menuitem', { name: 'Rename' })).toBeFocused();

  await page.keyboard.press('ArrowDown');
  await expect(page.getByRole('menuitem', { name: 'Duplicate' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  await expect(trigger).toBeFocused();

  // Pointer activation need not focus the native trigger.
  await trigger.click();
  await expect(page.getByRole('menuitem', { name: 'Rename' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
});

test('opens a submenu anchored to its parent item', async ({ page }) => {
  await mountComponent(
    page,
    `
      <lw-button popovertarget="actions-menu">Actions</lw-button>
      <lw-menu id="actions-menu" label="Actions" popover>
        <lw-menu-item>
          <lw-button
            lw-menu-action
            slot="action"
            popovertarget="share-options"
          >Share</lw-button>
          <span slot="supporting-text">Team</span>
          <lw-menu id="share-options" label="Share options" menu-type="submenu" style="--lw-menu-offset: 8px">
            <lw-menu-item>Copy link</lw-menu-item>
          </lw-menu>
        </lw-menu-item>
        <lw-menu-item>
          <button slot="action" popovertarget="share-options">Send</button>
        </lw-menu-item>
      </lw-menu>
    `,
    '[data-component-fixture] > lw-menu'
  );

  await page.getByRole('button', { name: 'Actions' }).click();
  const share = page.getByRole('menuitem', { name: 'Share' });
  await expect(share).toBeFocused();
  await page.keyboard.press('ArrowRight');

  const submenu = page.getByRole('menu', { name: 'Share options' });
  await expect(submenu).toBeVisible();
  expect(await submenu.evaluate((element) => element.matches(':popover-open'))).toBe(true);

  const items = page.locator('#actions-menu > lw-menu-item');
  const expectAnchoredTo = async (index: number) => {
    await expect(page.getByRole('menuitem', { name: 'Copy link' })).toBeFocused();
    const parentBox = await items.nth(index).boundingBox();
    const submenuBox = await submenu.boundingBox();
    expect(parentBox).not.toBeNull();
    expect(submenuBox).not.toBeNull();
    expect(submenuBox!.x).toBeCloseTo(parentBox!.x + parentBox!.width + 8, 0);
    expect(submenuBox!.y).toBeCloseTo(parentBox!.y, 0);
  };
  await expectAnchoredTo(0);

  await page.keyboard.press('Escape');
  await expect(submenu).toBeHidden();
  await items.nth(1).evaluate(item => item.append(document.querySelector('#share-options')!));
  await page.getByRole('menuitem', { name: 'Send' }).click();
  await expectAnchoredTo(1);
});

test('supports explicit popover target actions on lw-button', async ({ page }) => {
  await mountComponent(
    page,
    `
      <lw-button popovertarget="controlled-menu" popovertargetaction="show">Show menu</lw-button>
      <lw-button popovertarget="controlled-menu" popovertargetaction="hide">Hide menu</lw-button>
      <lw-menu id="controlled-menu" label="Controlled menu" popover>
        <lw-menu-item>Menu action</lw-menu-item>
      </lw-menu>
    `,
    '[data-component-fixture] > lw-menu'
  );

  const menu = page.getByRole('menu', { name: 'Controlled menu' });
  await page.getByRole('button', { name: 'Show menu' }).click();
  await expect(menu).toBeVisible();

  await page.getByRole('button', { name: 'Hide menu' }).click();
  await expect(menu).toBeHidden();
});
