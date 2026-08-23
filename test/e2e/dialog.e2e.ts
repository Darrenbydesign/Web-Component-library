import { expect, test } from '@playwright/test';
import { mountComponent } from './mount-component';

test.describe('lw-dialog', () => {
  test('opens modally, names itself from visible content, and restores focus after Escape', async ({ page }) => {
    await mountComponent(page, `
      <button type="button" data-trigger>Review release</button>
      <lw-dialog data-dialog>
        <h2 slot="heading">Publish this release?</h2>
        <button slot="close" type="button" data-dialog-close>Close</button>
        <p>Publishing makes the components available to consumers.</p>
        <button slot="actions" type="button" data-dialog-close>Cancel</button>
        <button slot="actions" type="button" data-dialog-close data-dialog-value="publish" data-dialog-initial-focus>Publish</button>
      </lw-dialog>
    `, 'lw-dialog[data-dialog]');

    const trigger = page.getByRole('button', { name: 'Review release' });
    const dialogHost = page.locator('lw-dialog');
    await trigger.focus();
    await dialogHost.evaluate((element) => {
      const triggerElement = document.querySelector<HTMLElement>('[data-trigger]');
      (element as HTMLElement & { showModal: (invoker: HTMLElement | null) => void }).showModal(triggerElement);
    });

    const dialog = page.getByRole('dialog', { name: 'Publish this release?' });
    await expect(dialog).toBeVisible();
    await expect(dialog).toMatchAriaSnapshot(`
      - dialog "Publish this release?":
        - heading "Publish this release?" [level=2]
        - button "Close"
        - paragraph: Publishing makes the components available to consumers.
        - button "Cancel"
        - button "Publish"
    `);
    await expect(page.getByRole('button', { name: 'Publish' })).toBeFocused();

    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
  });

  test('closes from a consumer-owned action and reports its return value', async ({ page }) => {
    await mountComponent(page, `
      <button type="button" data-trigger>Open</button>
      <lw-dialog data-dialog>
        <h2 slot="heading">Confirm action</h2>
        <p>Choose an action.</p>
        <button slot="actions" type="button" data-dialog-close data-dialog-value="confirm">Confirm</button>
      </lw-dialog>
    `, 'lw-dialog[data-dialog]');

    const host = page.locator('lw-dialog');
    await host.evaluate((element) => {
      (window as Window & { dialogResult?: string }).dialogResult = undefined;
      element.addEventListener('lw-dialog-close', (event) => {
        (window as Window & { dialogResult?: string }).dialogResult = (event as CustomEvent).detail.returnValue;
      });
      (element as HTMLElement & { showModal: () => void }).showModal();
    });

    await page.getByRole('button', { name: 'Confirm' }).click();
    await expect(page.getByRole('dialog', { name: 'Confirm action' })).toBeHidden();
    await expect.poll(() => page.evaluate(() => (window as Window & { dialogResult?: string }).dialogResult)).toBe('confirm');
  });
});
