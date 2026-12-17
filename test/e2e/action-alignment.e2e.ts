import { expect, test } from '@playwright/test';
import { mountComponent } from './mount-component';

test.describe('action-region alignment', () => {
  test('defaults named component action regions to logical end', async ({ page }) => {
    await mountComponent(page, `
      <div style="display: grid; gap: 1rem; inline-size: 28rem">
        <lw-inline-alert data-alignment state="warning">
          Review the changes.
          <button slot="actions">Review</button>
        </lw-inline-alert>
        <lw-card>
          <p>Card content</p>
          <lw-card-footer>
            <button slot="actions">Save card</button>
          </lw-card-footer>
        </lw-card>
        <lw-list style="inline-size: 20rem">
          <lw-list-header><h3>Projects</h3></lw-list-header>
          <lw-list-item>
            <p>List content</p>
            <button slot="actions">Open item</button>
          </lw-list-item>
          <lw-list-footer>
            <span>2 items</span>
            <button slot="actions">Manage list</button>
          </lw-list-footer>
        </lw-list>
        <lw-toast-region aria-label="Notifications" style="position: static; inline-size: 28rem">
          <lw-toast open>
            Changes saved.
            <button slot="actions">Undo</button>
          </lw-toast>
        </lw-toast-region>
      </div>
    `, 'lw-inline-alert[data-alignment]');

    await expect(page.getByRole('heading', { name: 'Projects' })).toBeVisible();
    const open = page.getByRole('button', { name: 'Open item' });
    const manage = page.getByRole('button', { name: 'Manage list' });
    await expect(manage).toBeVisible();
    await open.focus();
    await page.keyboard.press('Tab');
    await expect(manage).toBeFocused();

    const alignments = await page.locator('[data-component-fixture]').evaluate((fixture) => {
      const queries: Array<[string, string]> = [
        ['lw-inline-alert', 'footer'],
        ['lw-card-footer', '.action-container'],
        ['lw-list-item', '.actions'],
        ['lw-list-footer', '.actions'],
        ['lw-toast', '.actions']
      ];

      return queries.map(([hostSelector, regionSelector]) => {
        const host = fixture.querySelector(hostSelector);
        const region = host?.shadowRoot?.querySelector(regionSelector);

        if (!(region instanceof HTMLElement)) throw new Error(`Missing ${hostSelector} action region`);
        return getComputedStyle(region).justifyContent;
      });
    });

    expect(alignments).toEqual(['end', 'end', 'end', 'end', 'end']);
  });

  test('places demo form and card actions at the container end', async ({ page }) => {
    await page.goto('/');

    for (const formName of ['Selection components demo', 'Select components demo', 'Input components demo']) {
      const form = page.getByRole('form', { name: formName });
      const actionRow = form.locator('.form-actions');
      const geometry = await actionRow.evaluate((row) => {
        const lastAction = row.lastElementChild;
        if (!(lastAction instanceof HTMLElement)) throw new Error('Missing form action');

        return {
          actionRight: lastAction.getBoundingClientRect().right,
          justifyContent: getComputedStyle(row).justifyContent,
          rowRight: row.getBoundingClientRect().right
        };
      });

      expect(geometry.justifyContent).toBe('end');
      expect(Math.abs(geometry.rowRight - geometry.actionRight)).toBeLessThanOrEqual(1);
    }

    const cardFooter = page.locator('#cards lw-card-footer').filter({ hasText: 'Review' });
    await expect(cardFooter.locator('[slot="actions"]')).toHaveText('Review');
    await expect(cardFooter.locator('[slot="actions"]')).toBeVisible();
  });
});
