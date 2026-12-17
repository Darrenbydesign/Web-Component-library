import { expect, test } from '@playwright/test';
import { mountComponent } from './mount-component';
import { tabsToNativeLinks } from './native-tab';

test.describe('pagination', () => {
  test('exposes native links with current and disabled page state', async ({ page }) => {
    await mountComponent(
      page,
      `
        <lw-pagination label="Search results">
          <lw-pagination-item disabled><a href="?page=1">Previous</a></lw-pagination-item>
          <lw-pagination-item current><a href="?page=1">1</a></lw-pagination-item>
          <lw-pagination-item optional><a href="?page=2">2</a></lw-pagination-item>
          <lw-pagination-item optional><a href="?page=3">3</a></lw-pagination-item>
          <lw-pagination-item><span aria-hidden="true">…</span></lw-pagination-item>
          <lw-pagination-item><a href="?page=12">12</a></lw-pagination-item>
          <lw-pagination-item><a href="?page=2">Next</a></lw-pagination-item>
        </lw-pagination>
      `,
      'lw-pagination'
    );

    await expect(page.getByRole('navigation', { name: 'Search results' })).toMatchAriaSnapshot(`
      - navigation "Search results":
        - list:
          - listitem:
            - link "Previous" [disabled]
          - listitem:
            - link "1"
          - listitem:
            - link "2"
          - listitem:
            - link "3"
          - listitem
          - listitem:
            - link "12"
          - listitem:
            - link "Next"
    `);

    await expect(page.getByRole('link', { name: '1', exact: true })).toHaveAttribute('aria-current', 'page');
  });

  test('collapses optional page links in a narrow container without hiding the current page', async ({ page }) => {
    await mountComponent(
      page,
      `
        <div style="inline-size: 20rem">
          <lw-pagination label="Results pages">
            <lw-pagination-item><a href="?page=1">Previous</a></lw-pagination-item>
            <lw-pagination-item optional><a href="?page=1">1</a></lw-pagination-item>
            <lw-pagination-item optional current><a href="?page=2">2</a></lw-pagination-item>
            <lw-pagination-item optional><a href="?page=3">3</a></lw-pagination-item>
            <lw-pagination-item><a href="?page=3">Next</a></lw-pagination-item>
          </lw-pagination>
        </div>
      `,
      'lw-pagination'
    );

    await expect(page.getByRole('link', { name: '1' })).toBeHidden();
    await expect(page.getByRole('link', { name: '2' })).toBeVisible();
    await expect(page.getByRole('link', { name: '3' })).toBeHidden();
  });
});

for (const move of ['reorder', 'reinsert']) {
  test('pagination retains action state after consumer ' + move, async ({ page }) => {
    await mountComponent(page,
      '<button>Before pagination</button><lw-pagination label="Results">' +
        '<lw-pagination-item current><a href="#current">Current</a></lw-pagination-item>' +
        '<lw-pagination-item disabled><a href="#previous" aria-disabled="false" tabindex="0">Previous</a></lw-pagination-item>' +
      '</lw-pagination><button>After pagination</button>', 'lw-pagination');
    const current = page.getByRole('link', { name: 'Current', exact: true });
    const disabled = page.getByRole('link', { name: 'Previous', exact: true });
    await expect(current).toHaveAttribute('aria-current', 'page');
    await expect(disabled).toHaveAttribute('aria-disabled', 'true');
    await page.locator('lw-pagination').evaluate((pagination, operation) => {
      if (operation === 'reorder') {
        pagination.append(...Array.from(pagination.children).reverse());
      } else {
        const items = Array.from(pagination.children);
        items.forEach(item => item.remove());
        pagination.append(...items);
      }
    }, move);
    await expect(current).toHaveAttribute('aria-current', 'page');
    await expect(disabled).toHaveAttribute('aria-disabled', 'true');
    await expect(disabled).toHaveAttribute('tabindex', '-1');
    const tabsToLinks = await tabsToNativeLinks(page);
    await expect(current).not.toHaveAttribute('tabindex');
    await page.getByRole('button', { name: 'Before pagination' }).focus();
    if (tabsToLinks) {
      await page.keyboard.press('Tab');
      await expect(current).toBeFocused();
    }
    await page.keyboard.press('Tab');
    await expect(page.getByRole('button', { name: 'After pagination' })).toBeFocused();
    expect(await disabled.evaluate(link => link.dispatchEvent(
      new MouseEvent('click', { bubbles: true, composed: true, cancelable: true })
    ))).toBe(false);
    await page.locator('lw-pagination-item[disabled]').evaluate(item => item.removeAttribute('disabled'));
    await expect(disabled).toHaveAttribute('aria-disabled', 'false');
    await expect(disabled).toHaveAttribute('tabindex', '0');
  });
}
