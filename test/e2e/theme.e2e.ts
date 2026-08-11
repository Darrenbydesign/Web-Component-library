import { expect, test } from '@playwright/test';
import { mountComponent } from './mount-component';

test.describe('page color scheme', () => {
  test('custom theme card toggles between default and Holo graphic styling', async ({ page }) => {
    await page.goto('/');

    const playground = page.locator('[data-custom-theme]');
    const card = page.locator('#custom-theme-card');
    const toggle = page.getByRole('button', { name: 'Use Holo graphic theme' });
    const action = page.locator('#custom-theme-card lw-button');

    await expect(playground).toHaveAttribute('data-custom-theme', 'default');
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await expect(card).toHaveCSS('background-image', 'none');
    await expect(card).toHaveCSS('color-scheme', 'light');

    await toggle.click();

    await expect(playground).toHaveAttribute('data-custom-theme', 'holo');
    await expect(page.getByRole('button', { name: 'Use default styling' }))
      .toHaveAttribute('aria-pressed', 'true');
    await expect(card).toHaveCSS('color-scheme', 'dark');
    await expect(card).toHaveCSS('border-color', 'rgb(103, 232, 249)');
    await expect(card).toHaveCSS('background-image', /linear-gradient/);
    await expect(action).toHaveCSS('background-image', /linear-gradient/);
    await expect(page.getByText('Holo graphic theme', { exact: true })).toBeVisible();

    await page.getByRole('button', { name: 'Use default styling' }).click();

    await expect(playground).toHaveAttribute('data-custom-theme', 'default');
    await expect(page.getByRole('button', { name: 'Use Holo graphic theme' }))
      .toHaveAttribute('aria-pressed', 'false');
    await expect(card).toHaveCSS('background-image', 'none');
    await expect(card).toHaveCSS('color-scheme', 'light');
    await expect(page.getByText('Default styling', { exact: true })).toBeVisible();
  });

  test('demo first load and toggle stay consistent with a dark system preference', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('/');
    await page.locator('lw-button').first().evaluate(async (element) => {
      await customElements.whenDefined(element.localName);
    });

    const demoShell = page.locator('.demo-shell');
    const defaultButton = page.locator('lw-button').filter({ hasText: 'Default button' });
    const getComponentThemeState = () => demoShell.evaluate((shell) => {
      const components = [...shell.querySelectorAll<HTMLElement>('*')]
        .filter((element) => element.localName.startsWith('lw-'));

      return components.map((component) => ({
        attribute: component.getAttribute('color-scheme'),
        computed: getComputedStyle(component).colorScheme
      }));
    });

    await expect(demoShell).toHaveAttribute('data-theme', 'light');
    expect(await getComponentThemeState()).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ attribute: null, computed: 'light' })
      ])
    );
    expect((await getComponentThemeState()).every(({ attribute, computed }) =>
      attribute === null && computed === 'light'
    )).toBe(true);
    await expect(defaultButton).toHaveCSS('background-color', 'rgb(255, 255, 255)');

    await page.getByRole('button', { name: 'Use dark mode' }).click();

    await expect(demoShell).toHaveAttribute('data-theme', 'dark');
    expect((await getComponentThemeState()).every(({ attribute, computed }) =>
      attribute === null && computed === 'dark'
    )).toBe(true);
    await expect(defaultButton).toHaveCSS('background-color', 'rgb(15, 23, 42)');

    await demoShell.evaluate((shell) => {
      const button = document.createElement('lw-button');
      button.setAttribute('data-dynamic-theme-test', '');
      button.textContent = 'Dynamic action';
      shell.append(button);
    });

    const dynamicButton = page.locator('lw-button[data-dynamic-theme-test]');
    await expect(dynamicButton).not.toHaveAttribute('color-scheme');
    await expect(dynamicButton).toHaveCSS('color-scheme', 'dark');
  });

  test('custom theme demo reflows without page overflow at 320 CSS pixels', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 900 });
    await page.goto('/');
    await expect(page.locator('[data-custom-theme]')).toBeVisible();

    const layout = await page.locator('[data-custom-theme]').evaluate((playground) => ({
      documentWidth: document.documentElement.scrollWidth,
      viewportWidth: document.documentElement.clientWidth,
      playgroundLeft: playground.getBoundingClientRect().left,
      playgroundRight: playground.getBoundingClientRect().right
    }));

    expect(layout.documentWidth).toBeLessThanOrEqual(layout.viewportWidth);
    expect(layout.playgroundLeft).toBeGreaterThanOrEqual(0);
    expect(layout.playgroundRight).toBeLessThanOrEqual(layout.viewportWidth);
  });

  test('components inherit page changes and retain explicit local overrides', async ({ page }) => {
    await mountComponent(page, `
      <div data-page-theme style="color-scheme: dark">
        <lw-card data-inherited-card>
          <lw-button data-inherited-button>Inherited action</lw-button>
        </lw-card>
        <lw-card data-local-card color-scheme="light">
          Local light override
        </lw-card>
      </div>
    `, 'lw-card[data-inherited-card]');

    const pageTheme = page.locator('[data-page-theme]');
    const inheritedCard = page.locator('lw-card[data-inherited-card]');
    const inheritedButton = page.locator('lw-button[data-inherited-button]');
    const localCard = page.locator('lw-card[data-local-card]');

    await expect(inheritedCard).not.toHaveAttribute('color-scheme');
    await expect(inheritedCard).toHaveCSS('color-scheme', 'dark');
    await expect(inheritedCard).toHaveCSS('background-color', 'rgb(15, 23, 42)');
    await expect(inheritedButton).toHaveCSS('background-color', 'rgb(15, 23, 42)');
    await expect(localCard).toHaveCSS('color-scheme', 'light');
    await expect(localCard).toHaveCSS('background-color', 'rgb(255, 255, 255)');

    await pageTheme.evaluate((element) => {
      (element as HTMLElement).style.colorScheme = 'light';
    });

    await expect(inheritedCard).toHaveCSS('color-scheme', 'light');
    await expect(inheritedCard).toHaveCSS('background-color', 'rgb(255, 255, 255)');
    await expect(inheritedButton).toHaveCSS('background-color', 'rgb(255, 255, 255)');
    await expect(localCard).toHaveCSS('color-scheme', 'light');

    await localCard.evaluate((element) => element.setAttribute('color-scheme', 'dark'));

    await expect(localCard).toHaveCSS('color-scheme', 'dark');
    await expect(localCard).toHaveCSS('background-color', 'rgb(15, 23, 42)');
  });
});
