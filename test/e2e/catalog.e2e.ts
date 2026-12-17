import { expect, test } from '@playwright/test';

const categories = [
  { name: 'Actions', id: 'actions', tags: ['lw-button', 'lw-link', 'lw-menu'] },
  {
    name: 'Notification and feedback',
    id: 'feedback',
    tags: ['lw-alert', 'lw-inline-alert', 'lw-toast', 'lw-toast-region', 'lw-tag', 'lw-tooltip', 'lw-progress']
  },
  {
    name: 'Selection',
    id: 'selection',
    tags: ['lw-checkbox', 'lw-radio', 'lw-switch', 'lw-slider', 'lw-select', 'lw-form-group']
  },
  {
    name: 'Navigation',
    id: 'navigation',
    tags: ['lw-site-nav', 'lw-side-nav', 'lw-tab', 'lw-pagination']
  },
  { name: 'Containers', id: 'containers', tags: ['lw-button-group', 'lw-card', 'lw-list'] },
  { name: 'Data display', id: 'data-display', tags: ['lw-table'] },
  { name: 'Inputs', id: 'inputs', tags: ['lw-form-control'] },
  { name: 'Foundations', id: 'foundations', tags: ['lw-icon'] }
];

test.describe('demo component catalog', () => {
  test('organizes every component family under an accessible category landmark', async ({ page }) => {
    await page.goto('/');

    const navigation = page.getByRole('navigation', { name: 'Component categories' });
    await expect(navigation).toBeVisible();

    const headings = page.locator('.demo-category > .demo-category-header').getByRole('heading', { level: 2 });
    await expect(headings).toHaveText([
      'Action components',
      'Notification and feedback components',
      'Selection components',
      'Navigation components',
      'Container components',
      'Data display components',
      'Input components',
      'System foundations'
    ]);

    for (const category of categories) {
      const link = navigation.getByRole('link', { name: category.name, exact: true });
      const section = page.locator(`#${category.id}`);
      await expect(section).toHaveRole('region');
      await expect(section).toHaveAttribute('aria-labelledby', `${category.id}-heading`);

      await expect(link).toHaveAttribute('href', `#${category.id}`);
      await expect(section).toBeVisible();

      for (const tag of category.tags) {
        expect(await section.locator(tag).count(), `${tag} should appear in #${category.id}`)
          .toBeGreaterThan(0);
      }
    }

    await navigation.getByRole('link', { name: 'Foundations', exact: true }).click();
    await expect(page).toHaveURL(/#foundations$/);
  });

  test('submits selection and input demonstrations independently', async ({ page }) => {
    await page.goto('/');

    const selection = page.getByRole('form', { name: 'Selection components demo' });
    await selection.getByRole('radio', { name: 'Compact' }).click();
    await selection.getByRole('checkbox', { name: 'Receive updates' }).click();
    await selection.getByRole('button', { name: 'Submit selection form' }).click();

    await expect(selection.locator('[data-form-output]')).toContainText('"density": "compact"');
    await expect(selection.locator('[data-form-output]')).not.toContainText('"search"');

    const selects = page.getByRole('form', { name: 'Select components demo' });
    await selects.getByRole('combobox', { name: 'Release channel' }).selectOption('preview');
    await selects.getByRole('combobox', { name: 'Component category' }).selectOption('selection');
    await selects.getByRole('button', { name: 'Submit select form' }).click();

    await expect(selects.locator('[data-form-output]')).toContainText('"releaseChannel": "preview"');
    await expect(selects.locator('[data-form-output]')).toContainText(
      '"topics": [\n    "accessibility",\n    "tokens"\n  ]'
    );
    await expect(selects.locator('[data-form-output]')).not.toContainText('"density"');

    const inputs = page.locator('#inputs');
    await inputs.getByRole('searchbox', { name: 'Search' }).fill('tooltip');
    await inputs.getByLabel('Password').fill('demo-password');
    await inputs.getByRole('button', { name: 'Submit input form' }).click();

    const inputOutput = inputs
      .locator('form[aria-label="Input components demo"]')
      .locator('[data-form-output]');
    await expect(inputOutput).toContainText('"search": "tooltip"');
    await expect(inputOutput).not.toContainText('"density"');
  });

  test('keeps the category catalog within a narrow viewport', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 900 });
    await page.goto('/');

    const layout = await page.getByRole('navigation', { name: 'Component categories' })
      .evaluate((navigation) => ({
        documentWidth: document.documentElement.scrollWidth,
        viewportWidth: document.documentElement.clientWidth,
        left: navigation.getBoundingClientRect().left,
        right: navigation.getBoundingClientRect().right
      }));

    expect(layout.documentWidth).toBeLessThanOrEqual(layout.viewportWidth);
    expect(layout.left).toBeGreaterThanOrEqual(0);
    expect(layout.right).toBeLessThanOrEqual(layout.viewportWidth);
  });

  test('documents every foundation with navigable responsive specimens', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 900 });
    await page.goto('/#foundations');

    const foundations = page.locator('#foundations');
    const navigation = foundations.getByRole('navigation', { name: 'Foundation specifications' });
    const specifications = ['Spacing', 'Color', 'Sizing', 'Density', 'Typography'];

    for (const name of specifications) {
      const id = `foundation-${name.toLowerCase()}`;
      await expect(navigation.getByRole('link', { name, exact: true })).toHaveAttribute('href', `#${id}`);
      await expect(foundations.locator(`#${id}`).getByRole('heading', { name, exact: true })).toBeVisible();
    }

    await expect(navigation.locator('lw-link')).toHaveCount(5);
    await expect(foundations.locator('lw-card.foundation-guidance-card')).toHaveCount(5);

    const spacingExample = foundations.locator('lw-card.spacing-example');
    await expect(spacingExample.locator('lw-card-header')).toHaveCount(1);
    await expect(spacingExample.locator('lw-card-footer')).toHaveCount(1);
    await expect(spacingExample.getByRole('button', { name: 'Review spacing' })).toBeVisible();

    const densityExamples = foundations.locator('lw-card-group.density-comparison');
    await expect(densityExamples.locator(':scope > lw-card')).toHaveCount(3);
    await expect(foundations.locator('lw-list.foundation-callout-list')).toHaveCount(5);
    await expect(foundations.locator('lw-list.foundation-callout-list > lw-list-item')).toHaveCount(10);
    await expect(foundations.getByRole('list', { name: 'Spacing callouts' })).toBeVisible();

    const typographyRoles = foundations.locator('lw-list.typography-role-list');
    await expect(typographyRoles.locator(':scope > lw-list-item')).toHaveCount(4);
    await expect(typographyRoles.locator('lw-list-header')).toHaveCount(4);
    await expect(foundations.getByRole('list', { name: 'Typography roles' })).toBeVisible();
    expect(await foundations.locator('lw-tag').count()).toBeGreaterThanOrEqual(13);

    const layout = await foundations.locator('#foundation-spacing').evaluate((specification) => ({
      documentWidth: document.documentElement.scrollWidth,
      viewportWidth: document.documentElement.clientWidth,
      left: specification.getBoundingClientRect().left,
      right: specification.getBoundingClientRect().right
    }));

    expect(layout.documentWidth).toBeLessThanOrEqual(layout.viewportWidth);
    expect(layout.left).toBeGreaterThanOrEqual(0);
    expect(layout.right).toBeLessThanOrEqual(layout.viewportWidth);
  });
});
