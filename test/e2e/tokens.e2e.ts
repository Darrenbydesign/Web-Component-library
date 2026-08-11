import { expect, test, type Page } from '@playwright/test';
import { mountComponent } from './mount-component';

type MeasuredStyles = {
  borderContrast: number;
  focusContrast: number;
  primaryContrast: number;
  tagContrasts: number[];
  targetHeight: number;
};

async function measureAccessibilityStyles(page: Page, scheme: 'light' | 'dark') {
  return page.locator(`[data-token-audit="${scheme}"]`).evaluate((container): MeasuredStyles => {
    const parseRgb = (value: string) => {
      const channels = value.match(/[\d.]+/g)?.slice(0, 3).map(Number);
      if (!channels || channels.length !== 3) throw new Error(`Unsupported color: ${value}`);
      return channels.map((channel) => channel / 255);
    };
    const luminance = (value: string) => parseRgb(value)
      .map((channel) => channel <= 0.04045
        ? channel / 12.92
        : ((channel + 0.055) / 1.055) ** 2.4)
      .reduce((sum, channel, index) => sum + channel * [0.2126, 0.7152, 0.0722][index], 0);
    const contrast = (first: string, second: string) => {
      const values = [luminance(first), luminance(second)].sort((a, b) => b - a);
      return (values[0] + 0.05) / (values[1] + 0.05);
    };

    const defaultHost = container.querySelector('lw-button[data-default]');
    const primaryHost = container.querySelector('lw-button[variant="primary"]');
    const defaultButton = defaultHost?.shadowRoot?.querySelector('button');
    const primaryButton = primaryHost?.shadowRoot?.querySelector('button');
    if (
      !(defaultHost instanceof HTMLElement)
      || !(primaryHost instanceof HTMLElement)
      || !(defaultButton instanceof HTMLButtonElement)
      || !(primaryButton instanceof HTMLButtonElement)
    ) {
      throw new Error('Expected rendered button controls');
    }

    const containerBackground = getComputedStyle(container).backgroundColor;
    const defaultHostStyle = getComputedStyle(defaultHost);
    const defaultButtonStyle = getComputedStyle(defaultButton);
    const primaryHostStyle = getComputedStyle(primaryHost);
    const tagContrasts = [...container.querySelectorAll('lw-tag')].map((host) => {
      const tag = host.shadowRoot?.querySelector('span, button');
      if (!(tag instanceof HTMLElement)) throw new Error('Expected rendered tag');
      const style = getComputedStyle(tag);
      return contrast(style.color, style.backgroundColor);
    });

    return {
      borderContrast: contrast(defaultHostStyle.borderColor, defaultHostStyle.backgroundColor),
      focusContrast: contrast(defaultButtonStyle.outlineColor, containerBackground),
      primaryContrast: contrast(primaryHostStyle.color, primaryHostStyle.backgroundColor),
      tagContrasts,
      targetHeight: Number.parseFloat(defaultButtonStyle.height)
    };
  });
}

test.describe('brand and accessibility tokens', () => {
  test('maintains contrast, focus visibility, and comfortable targets in both schemes', async ({ page }) => {
    await mountComponent(page, `
      <div data-token-audit="light" style="background: white; color-scheme: light; padding: 1rem">
        <lw-button data-default>Light default action</lw-button>
        <lw-button variant="primary">Light primary action</lw-button>
        <lw-tag state="info">Info</lw-tag>
        <lw-tag state="success">Success</lw-tag>
        <lw-tag state="warning">Warning</lw-tag>
        <lw-tag state="error">Error</lw-tag>
      </div>
      <div data-token-audit="dark" style="background: #0f172a; color-scheme: dark; padding: 1rem">
        <lw-button data-default>Dark default action</lw-button>
        <lw-button variant="primary">Dark primary action</lw-button>
        <lw-tag state="info">Info</lw-tag>
        <lw-tag state="success">Success</lw-tag>
        <lw-tag state="warning">Warning</lw-tag>
        <lw-tag state="error">Error</lw-tag>
      </div>
    `, '[data-token-audit="light"] lw-button[data-default]');

    await page.keyboard.press('Tab');
    await expect(page.getByRole('button', { name: 'Light default action' })).toBeFocused();

    const light = await measureAccessibilityStyles(page, 'light');
    expect(light.targetHeight).toBeGreaterThanOrEqual(44);
    expect(light.borderContrast).toBeGreaterThanOrEqual(3);
    expect(light.focusContrast).toBeGreaterThanOrEqual(3);
    expect(light.primaryContrast).toBeGreaterThanOrEqual(4.5);
    expect(light.tagContrasts.every((ratio) => ratio >= 4.5)).toBe(true);

    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await expect(page.getByRole('button', { name: 'Dark default action' })).toBeFocused();

    const dark = await measureAccessibilityStyles(page, 'dark');
    expect(dark.targetHeight).toBeGreaterThanOrEqual(44);
    expect(dark.borderContrast).toBeGreaterThanOrEqual(3);
    expect(dark.focusContrast).toBeGreaterThanOrEqual(3);
    expect(dark.primaryContrast).toBeGreaterThanOrEqual(4.5);
    expect(dark.tagContrasts.every((ratio) => ratio >= 4.5)).toBe(true);
  });

  test('removes component motion when reduced motion is requested', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await mountComponent(page, '<lw-button>Reduced motion action</lw-button>', 'lw-button');

    await expect(page.locator('lw-button')).toHaveCSS(
      '--lw-sys-motion-duration-feedback',
      '0ms'
    );
  });

  test('demonstrates the complete brand ramp and adaptive semantic pairs', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.token-swatch')).toHaveCount(11);

    const getContrasts = (selector: string) => page.locator(selector).evaluateAll((elements) => {
      const parseRgb = (value: string) => {
        const channels = value.match(/[\d.]+/g)?.slice(0, 3).map(Number) ?? [];
        return channels.map((channel) => channel / 255);
      };
      const luminance = (value: string) => parseRgb(value)
        .map((channel) => channel <= 0.04045
          ? channel / 12.92
          : ((channel + 0.055) / 1.055) ** 2.4)
        .reduce((sum, channel, index) => sum + channel * [0.2126, 0.7152, 0.0722][index], 0);

      return elements.map((element) => {
        const style = getComputedStyle(element);
        const values = [luminance(style.color), luminance(style.backgroundColor)]
          .sort((a, b) => b - a);
        return (values[0] + 0.05) / (values[1] + 0.05);
      });
    });

    expect((await getContrasts('.token-swatch')).every((ratio) => ratio >= 4.5)).toBe(true);
    expect((await getContrasts('.token-pair')).every((ratio) => ratio >= 4.5)).toBe(true);
    await page.getByRole('button', { name: 'Use dark mode' }).click();
    expect((await getContrasts('.token-swatch')).every((ratio) => ratio >= 4.5)).toBe(true);
    expect((await getContrasts('.token-pair')).every((ratio) => ratio >= 4.5)).toBe(true);
  });
});
