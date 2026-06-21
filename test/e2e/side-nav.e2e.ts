import { expect, test } from '@playwright/test';

import { mountComponent } from './mount-component';

const sideNavMarkup = `
  <lw-side-nav label="Account settings">
    <h2 slot="header">Settings</h2>
    <lw-side-nav-item collapsible>
      <span slot="label">Account</span>
      <ul>
        <lw-side-nav-item><a href="#profile">Profile</a></lw-side-nav-item>
        <lw-side-nav-item><a href="#security" aria-current="page">Security</a></lw-side-nav-item>
      </ul>
    </lw-side-nav-item>
    <lw-side-nav-item><a href="#notifications">Notifications</a></lw-side-nav-item>
    <small slot="footer">Account preferences</small>
  </lw-side-nav>
`;

test.describe('lw-side-nav', () => {
  test.beforeEach(async ({ page }) => {
    await mountComponent(page, sideNavMarkup, 'lw-side-nav');
  });

  test('exposes a labelled navigation landmark and list semantics', async ({ page }) => {
    const navigation = page.getByRole('navigation', { name: 'Account settings' });

    await expect(navigation).toMatchAriaSnapshot(`
      - navigation "Account settings":
        - heading "Settings" [level=2]
        - list:
          - listitem:
            - button "Account" [expanded]
            - list:
              - listitem:
                - link "Profile":
                  - /url: "#profile"
              - listitem:
                - link "Security":
                  - /url: "#security"
          - listitem:
            - link "Notifications":
              - /url: "#notifications"
        - text: Account preferences
    `);
    await expect(page.getByRole('link', { name: 'Security' })).toHaveAttribute('aria-current', 'page');
  });

  test('retains native sequential keyboard navigation and activation', async ({ page }) => {
    const accountDisclosure = page.getByRole('button', { name: 'Account' });
    const profileLink = page.getByRole('link', { name: 'Profile' });
    const securityLink = page.getByRole('link', { name: 'Security' });

    await page.keyboard.press('Tab');
    await expect(accountDisclosure).toBeFocused();

    await page.keyboard.press('Enter');
    await expect(accountDisclosure).toHaveAttribute('aria-expanded', 'false');
    await expect(profileLink).toBeHidden();

    await page.keyboard.press('Enter');
    await expect(accountDisclosure).toHaveAttribute('aria-expanded', 'true');

    await page.keyboard.press('Tab');
    await expect(profileLink).toBeFocused();

    await page.keyboard.press('Tab');
    await expect(securityLink).toBeFocused();

    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#security$/);
  });

  test('provides a visible focus indicator and distinct current-page state', async ({ page }) => {
    const accountDisclosure = page.getByRole('button', { name: 'Account' });
    const notificationsLink = page.getByRole('link', { name: 'Notifications' });
    const securityLink = page.getByRole('link', { name: 'Security' });

    await page.keyboard.press('Tab');
    await expect(accountDisclosure).toBeFocused();

    const focusOutline = await accountDisclosure.evaluate((button) => {
      const style = getComputedStyle(button);
      return { style: style.outlineStyle, width: style.outlineWidth };
    });
    const colors = await Promise.all([
      accountDisclosure.evaluate((button) => getComputedStyle(button).color),
      notificationsLink.evaluate((link) => getComputedStyle(link).color),
      securityLink.evaluate((link) => getComputedStyle(link).color)
    ]);

    expect(focusOutline.style).not.toBe('none');
    expect(Number.parseFloat(focusOutline.width)).toBeGreaterThanOrEqual(3);
    expect(colors[0]).not.toBe(colors[1]);
    expect(colors[2]).not.toBe(colors[1]);
  });

  test('supports recursive disclosure composition in dark mode', async ({ page }) => {
    await mountComponent(
      page,
      `
        <lw-side-nav label="Deep navigation" color-scheme="dark">
          <lw-side-nav-item collapsible expanded color-scheme="dark">
            <span slot="label">Level one</span>
            <ul>
              <lw-side-nav-item collapsible expanded color-scheme="dark">
                <span slot="label">Level two</span>
                <ul>
                  <lw-side-nav-item color-scheme="dark">
                    <a href="#level-three" aria-current="page">Level three</a>
                  </lw-side-nav-item>
                </ul>
              </lw-side-nav-item>
            </ul>
          </lw-side-nav-item>
        </lw-side-nav>
      `,
      'lw-side-nav'
    );

    const navigation = page.getByRole('navigation', { name: 'Deep navigation' });
    const disclosures = page.getByRole('button');
    const currentLink = page.getByRole('link', { name: 'Level three' });

    await expect(navigation).toMatchAriaSnapshot(`
      - navigation "Deep navigation":
        - list:
          - listitem:
            - button "Level one" [expanded]
            - list:
              - listitem:
                - button "Level two" [expanded]
                - list:
                  - listitem:
                    - link "Level three":
                      - /url: "#level-three"
    `);
    await expect(disclosures).toHaveCount(2);
    await expect(currentLink).toHaveAttribute('aria-current', 'page');

    const colorSchemes = await page.locator('lw-side-nav, lw-side-nav-item').evaluateAll((components) =>
      components.map((component) => getComputedStyle(component).colorScheme)
    );
    expect(colorSchemes.every((scheme) => scheme === 'dark')).toBe(true);
  });
});
