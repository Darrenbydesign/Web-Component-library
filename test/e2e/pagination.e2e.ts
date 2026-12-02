import { expect, test } from '@playwright/test';
import { mountComponent } from './mount-component';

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
