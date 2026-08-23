import { expect, test } from '@playwright/test';
import { mountComponent } from './mount-component';

test.describe('lw-breadcrumbs', () => {
  test('exposes a labelled breadcrumb trail with consumer-owned links and current page', async ({ page }) => {
    await mountComponent(page, `
      <lw-breadcrumbs label="Project location">
        <lw-breadcrumb-item><a href="#projects">Projects</a></lw-breadcrumb-item>
        <lw-breadcrumb-item><a href="#library">Component library</a></lw-breadcrumb-item>
        <lw-breadcrumb-item current><span>Breadcrumbs</span></lw-breadcrumb-item>
      </lw-breadcrumbs>
    `, 'lw-breadcrumbs');

    const trail = page.getByRole('navigation', { name: 'Project location' });
    await expect(trail).toMatchAriaSnapshot(`
      - navigation "Project location":
        - list:
          - listitem:
            - link "Projects"
          - listitem:
            - link "Component library"
          - listitem: Breadcrumbs
    `);
    await expect(page.getByText('Breadcrumbs', { exact: true })).toHaveAttribute('aria-current', 'page');

    const source = await page.locator('lw-breadcrumbs').evaluate((element) => ({
      firstHref: element.querySelector('a')?.getAttribute('href'),
      itemRoles: Array.from(element.children, (child) => child.getAttribute('role'))
    }));
    expect(source).toEqual({ firstHref: '#projects', itemRoles: ['listitem', 'listitem', 'listitem'] });
  });
});
