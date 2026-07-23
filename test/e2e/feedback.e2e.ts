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
});
