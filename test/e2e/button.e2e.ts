import { expect, test } from '@playwright/test';
import { mountComponent } from './mount-component';

test.describe('button actions', () => {
  test('uses consumer-owned slotted text as an icon-only button name', async ({ page }) => {
    await mountComponent(
      page,
      `
        <style>
          .sr-only {
            clip: rect(0 0 0 0);
            clip-path: inset(50%);
            height: 1px;
            overflow: hidden;
            position: absolute;
            white-space: nowrap;
            width: 1px;
          }
        </style>
        <lw-button data-icon-action icon-only>
          <lw-icon slot="leading-icon" name="search" size="inherit"></lw-icon>
          <span class="sr-only">Search components</span>
        </lw-button>
      `,
      'lw-button[data-icon-action]'
    );

    const button = page.getByRole('button', { name: 'Search components' });
    await expect(button).toMatchAriaSnapshot('- button "Search components"');

    const geometry = await page.locator('lw-button[data-icon-action]').evaluate((host) => {
      const button = host.shadowRoot?.querySelector('button');
      const icon = host.querySelector('lw-icon');

      if (!(button instanceof HTMLButtonElement) || !(icon instanceof HTMLElement)) {
        throw new Error('Expected a rendered button and icon');
      }

      const hostBounds = host.getBoundingClientRect();
      const buttonBounds = button.getBoundingClientRect();
      const iconBounds = icon.getBoundingClientRect();
      const buttonStyles = getComputedStyle(button);

      return {
        button: {
          height: buttonBounds.height,
          width: buttonBounds.width,
          x: buttonBounds.x,
          y: buttonBounds.y
        },
        buttonBorderWidth: buttonStyles.borderTopWidth,
        buttonMinHeight: buttonStyles.minHeight,
        host: {
          height: hostBounds.height,
          width: hostBounds.width,
          x: hostBounds.x,
          y: hostBounds.y
        },
        iconCenter: {
          x: iconBounds.x + iconBounds.width / 2,
          y: iconBounds.y + iconBounds.height / 2
        }
      };
    });

    expect(geometry.host.height).toBeGreaterThanOrEqual(44);
    expect(geometry.host.width).toBe(geometry.host.height);
    expect(geometry.button).toEqual(geometry.host);
    expect(geometry.buttonBorderWidth).toBe('0px');
    expect(geometry.buttonMinHeight).toBe('0px');
    expect(geometry.iconCenter.x).toBeCloseTo(
      geometry.button.x + geometry.button.width / 2,
      5
    );
    expect(geometry.iconCenter.y).toBeCloseTo(
      geometry.button.y + geometry.button.height / 2,
      5
    );
  });

  test('reflects pressed state for future button-group coordination', async ({ page }) => {
    await mountComponent(
      page,
      `
        <div role="group" aria-label="Text formatting">
          <lw-button data-bold toggle>
            <lw-icon slot="leading-icon" name="bold" size="inherit"></lw-icon>
            Bold
          </lw-button>
          <lw-button data-italic toggle pressed>
            <lw-icon slot="leading-icon" name="italic" size="inherit"></lw-icon>
            Italic
          </lw-button>
        </div>
      `,
      'lw-button[data-bold]'
    );

    const boldHost = page.locator('lw-button[data-bold]');
    const bold = page.getByRole('button', { name: 'Bold' });
    const italic = page.getByRole('button', { name: 'Italic' });

    await expect(bold).toHaveAttribute('aria-pressed', 'false');
    await expect(italic).toHaveAttribute('aria-pressed', 'true');

    await bold.click();

    await expect(boldHost).toHaveAttribute('pressed', '');
    await expect(bold).toHaveAttribute('aria-pressed', 'true');

    await bold.click();

    await expect(boldHost).not.toHaveAttribute('pressed');
    await expect(bold).toHaveAttribute('aria-pressed', 'false');
  });
});
