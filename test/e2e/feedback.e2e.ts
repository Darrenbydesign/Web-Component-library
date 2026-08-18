import { expect, test } from '@playwright/test';
import { mountComponent } from './mount-component';

test.describe('status and feedback components', () => {
  test('exposes native semantics and interactive behavior in the composed page', async ({ page }) => {
    await mountComponent(page, `
      <div data-feedback-group>
        <lw-tag>New</lw-tag>
        <lw-tag actionable>Filter</lw-tag>
        <lw-tooltip content="Helpful detail" placement="inline-end">
          <button slot="tooltip-trigger">Help</button>
        </lw-tooltip>
        <lw-alert state="error" dismissible>
          <button slot="alert-trigger">Show alert</button>
          <strong slot="header">Could not save</strong>
          Try again.
          <button slot="actions">Retry</button>
        </lw-alert>
        <lw-progress mode="metered" value="40" max="80" label="Upload"></lw-progress>
      </div>
    `, 'lw-tag:not([actionable])');

    await expect(page.getByText('New', { exact: true })).not.toHaveRole('button');
    await expect(page.getByRole('button', { name: 'Filter' })).toBeVisible();

    const help = page.getByRole('button', { name: 'Help' });
    await help.focus();
    await expect(page.getByRole('tooltip')).toBeVisible();
    await expect(page.locator('lw-tooltip').locator('[popover]:popover-open')).toHaveCount(1);
    await page.keyboard.press('Escape');
    await expect(page.getByRole('tooltip')).toBeHidden();

    await page.getByRole('button', { name: 'Show alert' }).click();
    await expect(page.getByRole('alert')).toBeVisible();
    await expect(page.locator('lw-alert').locator('[popover]:popover-open')).toHaveCount(1);
    await expect(page.getByText('Could not save')).toBeVisible();
    await page.getByRole('button', { name: 'Dismiss alert' }).click();
    await expect(page.getByRole('alert')).toBeHidden();

    await expect(page.getByRole('progressbar', { name: 'Upload' })).toHaveAttribute('value', '40');
  });

  test('composes persistent alerts and stacked toasts into the accessibility tree', async ({ page }) => {
    await mountComponent(page, `
      <div data-next-feedback>
        <lw-inline-alert state="warning" dismissible>
          <strong slot="header">Review required</strong>
          Confirm the token changes.
          <button slot="actions">Review changes</button>
        </lw-inline-alert>
        <lw-toast-region aria-label="Notifications" placement="block-start-inline-end">
          <lw-toast state="success" open>Changes saved.</lw-toast>
          <lw-toast state="error" open>
            Unable to publish.
            <button slot="actions">Retry</button>
          </lw-toast>
        </lw-toast-region>
      </div>
    `, 'lw-inline-alert');

    const inlineAlert = page.locator('lw-inline-alert');
    const region = page.getByRole('region', { name: 'Notifications' });

    await expect(inlineAlert.getByRole('alert')).toBeVisible();
    await expect(inlineAlert.getByRole('button', { name: 'Review changes' })).toBeVisible();
    await expect(region.getByRole('status')).toBeVisible();
    await expect(region.getByRole('alert')).toBeVisible();
    await expect(region.getByRole('button', { name: 'Retry' })).toBeVisible();

    await expect(region).toMatchAriaSnapshot(`
      - region "Notifications":
        - status:
          - text: Changes saved.
          - button "Dismiss notification"
        - alert:
          - text: Unable to publish.
          - button "Retry"
          - button "Dismiss notification"
    `);

    await inlineAlert.getByRole('button', { name: 'Dismiss alert' }).focus();
    await page.keyboard.press('Enter');
    await expect(inlineAlert).toBeHidden();
  });

  test('keeps timed toasts available for at least six seconds and pauses on hover', async ({ page }) => {
    await mountComponent(page, `
      <lw-toast-region aria-label="Notifications">
        <lw-toast timeout="1">Changes saved.</lw-toast>
      </lw-toast-region>
    `, 'lw-toast-region');
    await page.clock.install();

    const toast = page.locator('lw-toast');
    await toast.evaluate((element) => (element as HTMLElement & { show: () => void }).show());
    await expect(toast).toBeVisible();

    await page.clock.fastForward(3000);
    await toast.hover();
    await page.clock.fastForward(10000);
    await expect(toast).toBeVisible();

    await page.mouse.move(0, 0);
    await page.clock.fastForward(2000);
    await expect(toast).toBeVisible();
    await page.clock.fastForward(4000);
    await expect(toast).toBeHidden();
  });
});
