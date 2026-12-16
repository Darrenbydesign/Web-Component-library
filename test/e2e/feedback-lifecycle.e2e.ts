import { expect, test } from '@playwright/test';
import { mountComponent } from './mount-component';

test('moving a modal closes it, restores focus and allows a new modal session', async ({ page }) => {
  await mountComponent(page, `
    <button id="open">Open</button>
    <lw-dialog><h2 slot="heading">Confirm</h2><button data-dialog-initial-focus>Yes</button></lw-dialog>
    <button id="outside">Outside</button>`, 'lw-dialog');
  const dialog = page.locator('lw-dialog');
  const open = () => dialog.evaluate(el => (el as HTMLElementTagNameMap['lw-dialog']).showModal());
  await page.locator('#open').focus();
  await open();
  await expect(page.locator('dialog:modal')).toHaveCount(1);
  await dialog.evaluate(el => el.parentElement!.append(el));
  await expect(page.locator('dialog[open]')).toHaveCount(0);
  await expect(dialog).not.toHaveAttribute('open');
  await expect(page.locator('#open')).toBeFocused();
  await open();
  await expect(page.locator('dialog:modal')).toHaveCount(1);
  await expect(page.getByRole('button', { name: 'Yes' })).toBeFocused();
  await page.locator('#outside').focus();
  await expect(page.locator('#outside')).not.toBeFocused();
});

test('a reconnected popover button tracks external open and close events', async ({ page }) => {
  await mountComponent(page, `
    <lw-button popovertarget="options">Options</lw-button>
    <div id="options" popover>Options</div>`, 'lw-button');
  const trigger = page.getByRole('button', { name: 'Options' });
  const options = page.locator('#options');
  await options.evaluate(el => (el as HTMLElement).showPopover());
  await expect(trigger).toHaveAttribute('aria-expanded', 'true');
  await page.locator('lw-button').evaluate(el => el.parentElement!.append(el));
  await expect(trigger).toHaveAttribute('aria-expanded', 'true');
  await options.evaluate(el => (el as HTMLElement).hidePopover());
  await expect(trigger).toHaveAttribute('aria-expanded', 'false');
});

test('a timed toast resumes the remaining timeout after reinsertion', async ({ page }) => {
  await mountComponent(page, '<lw-toast timeout="6000">Saved</lw-toast>', 'lw-toast');
  await page.clock.install();
  const toast = page.locator('lw-toast');
  await toast.evaluate(el => (el as HTMLElementTagNameMap['lw-toast']).show());
  await expect(toast).toBeVisible();
  await page.clock.fastForward(3500);
  const detached = await toast.evaluateHandle(el => {
    el.remove();
    return el;
  });
  await page.clock.fastForward(10000);
  await page.locator('main').evaluate((main, el) => main.append(el), detached);
  await page.clock.fastForward(1000);
  await expect(toast).toBeVisible();
  await page.clock.fastForward(2000);
  await expect(toast).toBeHidden();
});
