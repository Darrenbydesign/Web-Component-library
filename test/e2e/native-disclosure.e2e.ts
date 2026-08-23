import { expect, test } from '@playwright/test';
import { mountComponent } from './mount-component';

test.describe('native disclosure roadmap decision', () => {
  test('uses the details name attribute for exclusive accordion state', async ({ page }) => {
    await mountComponent(page, `
      <section data-disclosures>
        <details name="sections" open>
          <summary>First section</summary>
          <p>First content</p>
        </details>
        <details name="sections">
          <summary>Second section</summary>
          <p>Second content</p>
        </details>
      </section>
    `, '[data-disclosures]');

    const first = page.locator('details').first();
    const second = page.locator('details').last();
    await expect(first).toHaveAttribute('open', '');
    await page.getByText('Second section').click();
    await expect(second).toHaveAttribute('open', '');
    await expect(first).not.toHaveAttribute('open', '');
  });
});
