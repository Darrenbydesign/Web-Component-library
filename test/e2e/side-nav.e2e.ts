import { expect, test } from '@playwright/test';

import { mountComponent } from './mount-component';

const sideNavMarkup = `
  <lw-side-nav label="Account settings" footer-variant="divided" sublist-variant="grouped">
    <h2 slot="header">Settings</h2>
    <lw-side-nav-category>Account category</lw-side-nav-category>
    <lw-side-nav-item><a href="#overview">Overview</a></lw-side-nav-item>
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
          - listitem: Account category
          - listitem:
            - link "Overview":
              - /url: "#overview"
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
    const overviewLink = page.getByRole('link', { name: 'Overview' });
    const accountDisclosure = page.getByRole('button', { name: 'Account' });
    const profileLink = page.getByRole('link', { name: 'Profile' });
    const securityLink = page.getByRole('link', { name: 'Security' });

    await page.keyboard.press('Tab');
    await expect(overviewLink).toBeFocused();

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

  test('applies footer and sub-category presentation variants without changing semantics', async ({ page }) => {
    const navigation = page.getByRole('navigation', { name: 'Account settings' });
    const sideNav = page.locator('lw-side-nav');
    const footer = page.locator('[slot="footer"]');
    const nestedList = page.locator('lw-side-nav-item > ul').first();

    await expect(navigation).toBeVisible();
    await expect(footer).toContainText('Account preferences');
    await expect(footer).toBeVisible();
    await expect(page.getByRole('list')).toHaveCount(2);

    const variants = await sideNav.evaluate((component) => {
      const footer = component.shadowRoot?.querySelector('footer');
      const nestedListStyle = getComputedStyle(component.querySelector('lw-side-nav-item > ul') as HTMLElement);
      const footerStyle = footer ? getComputedStyle(footer) : null;

      return {
        footerVariant: component.getAttribute('footer-variant'),
        sublistVariant: component.getAttribute('sublist-variant'),
        footerBorderWidth: footerStyle?.borderBlockStartWidth,
        nestedListBackground: nestedListStyle.backgroundColor
      };
    });

    await expect(nestedList).toHaveAttribute('role', 'list');
    expect(variants.footerVariant).toBe('divided');
    expect(variants.sublistVariant).toBe('grouped');
    expect(Number.parseFloat(variants.footerBorderWidth ?? '0')).toBeGreaterThanOrEqual(1);
    expect(variants.nestedListBackground).not.toBe('rgba(0, 0, 0, 0)');
  });

  test('renders category headers with lower emphasis than main navigation items', async ({ page }) => {
    await mountComponent(
      page,
      `
        <lw-side-nav label="Hierarchy example">
          <lw-side-nav-category>Foundation category</lw-side-nav-category>
          <lw-side-nav-item><a href="#overview">Overview</a></lw-side-nav-item>
          <lw-side-nav-item collapsible expanded>
            <span slot="label">Tokens</span>
            <ul>
              <lw-side-nav-item><a href="#tokens">Tokens</a></lw-side-nav-item>
              <lw-side-nav-item><a href="#typography">Typography</a></lw-side-nav-item>
            </ul>
          </lw-side-nav-item>
        </lw-side-nav>
      `,
      'lw-side-nav'
    );

    const hierarchy = await page.locator('lw-side-nav').evaluate((component) => {
      const mainLink = component.querySelector('a[href="#overview"]') as HTMLAnchorElement;
      const categoryHeader = component.querySelector('lw-side-nav-category')?.shadowRoot?.querySelector('span');
      const mainStyle = getComputedStyle(mainLink);
      const categoryStyle = getComputedStyle(categoryHeader as HTMLSpanElement);

      return {
        categoryColor: categoryStyle.color,
        categoryFontSize: Number.parseFloat(categoryStyle.fontSize),
        categoryLetterSpacing: Number.parseFloat(categoryStyle.letterSpacing),
        categoryLineHeight: Number.parseFloat(categoryStyle.lineHeight),
        categoryTextTransform: categoryStyle.textTransform,
        mainColor: mainStyle.color,
        mainFontSize: Number.parseFloat(mainStyle.fontSize)
      };
    });

    expect(hierarchy.categoryFontSize).toBeLessThan(hierarchy.mainFontSize);
    expect(hierarchy.categoryFontSize).toBeCloseTo(12, 0);
    expect(hierarchy.categoryColor).not.toBe(hierarchy.mainColor);
    expect(hierarchy.categoryLetterSpacing).toBeGreaterThan(0);
    expect(hierarchy.categoryLineHeight).toBeLessThan(hierarchy.mainFontSize * 1.5);
    expect(hierarchy.categoryTextTransform).toBe('uppercase');
  });

  test('keeps category headers distinct in dark mode', async ({ page }) => {
    await mountComponent(
      page,
      `
        <lw-side-nav label="Dark hierarchy example" color-scheme="dark">
          <lw-side-nav-category color-scheme="dark">Reference category</lw-side-nav-category>
          <lw-side-nav-item color-scheme="dark"><a href="#overview">Overview</a></lw-side-nav-item>
          <lw-side-nav-item collapsible expanded color-scheme="dark">
            <span slot="label">Resources</span>
            <ul>
              <lw-side-nav-item color-scheme="dark"><a href="#storybook">Storybook</a></lw-side-nav-item>
              <lw-side-nav-item color-scheme="dark"><a href="#releases">Releases</a></lw-side-nav-item>
            </ul>
          </lw-side-nav-item>
        </lw-side-nav>
      `,
      'lw-side-nav'
    );

    const hierarchy = await page.locator('lw-side-nav').evaluate((component) => {
      const mainLink = component.querySelector('a[href="#overview"]') as HTMLAnchorElement;
      const categoryHeader = component.querySelector('lw-side-nav-category')?.shadowRoot?.querySelector('span');
      const mainStyle = getComputedStyle(mainLink);
      const categoryStyle = getComputedStyle(categoryHeader as HTMLSpanElement);

      return {
        categoryColor: categoryStyle.color,
        categoryFontSize: Number.parseFloat(categoryStyle.fontSize),
        categoryLetterSpacing: Number.parseFloat(categoryStyle.letterSpacing),
        categoryLineHeight: Number.parseFloat(categoryStyle.lineHeight),
        categoryTextTransform: categoryStyle.textTransform,
        mainColor: mainStyle.color,
        mainFontSize: Number.parseFloat(mainStyle.fontSize)
      };
    });

    expect(hierarchy.categoryFontSize).toBeLessThan(hierarchy.mainFontSize);
    expect(hierarchy.categoryFontSize).toBeCloseTo(12, 0);
    expect(hierarchy.categoryColor).not.toBe(hierarchy.mainColor);
    expect(hierarchy.categoryLetterSpacing).toBeGreaterThan(0);
    expect(hierarchy.categoryLineHeight).toBeLessThan(hierarchy.mainFontSize * 1.5);
    expect(hierarchy.categoryTextTransform).toBe('uppercase');
  });

  test('supports item-level action slots and supporting text', async ({ page }) => {
    await mountComponent(
      page,
      `
        <lw-side-nav label="Rich item example">
          <lw-side-nav-category>Foundations</lw-side-nav-category>
          <lw-side-nav-item supporting-text="Components">
            <button slot="leading-action" type="button" aria-label="Favorite design tokens">★</button>
            <a href="#design-tokens">Design tokens</a>
            <button slot="trailing-action" type="button" aria-label="More design token actions">⋯</button>
          </lw-side-nav-item>
        </lw-side-nav>
      `,
      'lw-side-nav'
    );

    const favoriteAction = page.getByRole('button', { name: 'Favorite design tokens' });
    const primaryLink = page.getByRole('link', { name: 'Design tokens' });
    const trailingAction = page.getByRole('button', { name: 'More design token actions' });

    await expect(page.getByText('Components')).toBeVisible();

    await page.keyboard.press('Tab');
    await expect(favoriteAction).toBeFocused();

    await page.keyboard.press('Tab');
    await expect(primaryLink).toBeFocused();

    await page.keyboard.press('Tab');
    await expect(trailingAction).toBeFocused();

    const itemLayout = await page.locator('lw-side-nav-item').evaluate((item) => {
      const link = item.querySelector('a') as HTMLAnchorElement;
      const supportingText = item.shadowRoot?.querySelector('.supporting-text') as HTMLElement;
      const trailingSlot = item.shadowRoot?.querySelector('slot[name="trailing-action"]') as HTMLSlotElement;
      const trailingAction = trailingSlot.assignedElements()[0] as HTMLElement;
      const linkRect = link.getBoundingClientRect();
      const supportingRect = supportingText.getBoundingClientRect();
      const trailingRect = trailingAction.getBoundingClientRect();
      const supportingStyle = getComputedStyle(supportingText);

      return {
        linkRight: linkRect.right,
        supportingFontSize: Number.parseFloat(supportingStyle.fontSize),
        supportingRight: supportingRect.right,
        supportingText: supportingText.textContent?.trim(),
        trailingLeft: trailingRect.left
      };
    });

    expect(itemLayout.supportingText).toBe('Components');
    expect(itemLayout.supportingFontSize).toBeCloseTo(12, 0);
    expect(itemLayout.supportingRight).toBeLessThanOrEqual(itemLayout.trailingLeft);
    expect(itemLayout.supportingRight).toBeGreaterThan(itemLayout.linkRight);
  });

  test('lets nested content conform to a narrow container without horizontal overflow', async ({ page }) => {
    await mountComponent(
      page,
      `
        <div data-container-check style="inline-size: 12rem;">
          <lw-side-nav label="Narrow project navigation" footer-variant="sticky" sublist-variant="grouped">
            <h2 slot="header">Project documentation with a long title</h2>
            <lw-side-nav-category>Foundation category</lw-side-nav-category>
            <lw-side-nav-item><a href="#narrow-overview">Overview</a></lw-side-nav-item>
            <lw-side-nav-item collapsible expanded>
              <span slot="label">Tokens with long wording</span>
              <ul>
                <lw-side-nav-item>
                  <a href="#long-current" aria-current="page">Design-token-subcategory-with-a-very-long-unbroken-name</a>
                </lw-side-nav-item>
              </ul>
            </lw-side-nav-item>
            <small slot="footer">Footer-status-content-with-a-very-long-unbroken-word</small>
          </lw-side-nav>
        </div>
      `,
      'lw-side-nav'
    );

    const metrics = await page.locator('[data-container-check]').evaluate((container) => {
      const component = container.querySelector('lw-side-nav') as HTMLElement;
      const nav = component.shadowRoot?.querySelector('nav') as HTMLElement;
      const footer = component.querySelector('[slot="footer"]') as HTMLElement;
      const links = Array.from(component.querySelectorAll('a'));
      const disclosureButtons = Array.from(component.querySelectorAll('lw-side-nav-item'))
        .map((item) => item.shadowRoot?.querySelector('button'))
        .filter((button): button is HTMLButtonElement => Boolean(button));
      const measuredElements = [component, nav, footer, ...links, ...disclosureButtons];
      const containerRect = container.getBoundingClientRect();

      return {
        containerWidth: containerRect.width,
        containerScrollWidth: (container as HTMLElement).scrollWidth,
        maxElementWidth: Math.max(...measuredElements.map((element) => element.getBoundingClientRect().width)),
        navScrollWidth: nav.scrollWidth,
        navClientWidth: nav.clientWidth
      };
    });

    expect(metrics.containerScrollWidth).toBeLessThanOrEqual(metrics.containerWidth + 1);
    expect(metrics.maxElementWidth).toBeLessThanOrEqual(metrics.containerWidth + 1);
    expect(metrics.navScrollWidth).toBeLessThanOrEqual(metrics.navClientWidth + 1);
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
