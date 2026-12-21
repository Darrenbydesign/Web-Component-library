import { expect, test } from '@playwright/test';
import { mountComponent } from './mount-component';

test.describe('button group', () => {
  test('coordinates single selection and arrow-key focus without replacing button semantics', async ({ page }) => {
    await mountComponent(
      page,
      `
        <lw-button-group selection="single" gap="none" aria-label="View">
          <lw-button value="grid" pressed>Grid</lw-button>
          <lw-button value="list">List</lw-button>
          <lw-button value="table">Table</lw-button>
        </lw-button-group>
      `,
      'lw-button-group'
    );

    const grid = page.getByRole('button', { name: 'Grid' });
    const list = page.getByRole('button', { name: 'List' });
    const table = page.getByRole('button', { name: 'Table' });

    await grid.focus();
    await page.keyboard.press('ArrowRight');
    await expect(list).toBeFocused();
    await page.keyboard.press('Space');

    await expect(grid).toHaveAttribute('aria-pressed', 'false');
    await expect(list).toHaveAttribute('aria-pressed', 'true');
    await expect(table).toHaveAttribute('aria-pressed', 'false');
  });

  test('preserves direct button semantics and independent pressed states', async ({ page }) => {
    await mountComponent(
      page,
      `
        <lw-button-group data-formatting gap="none" aria-label="Text formatting">
          <lw-button toggle>Bold</lw-button>
          <lw-button toggle pressed>Italic</lw-button>
          <lw-button toggle>Underline</lw-button>
        </lw-button-group>
      `,
      'lw-button-group[data-formatting]'
    );

    const group = page.getByRole('group', { name: 'Text formatting' });
    const bold = page.getByRole('button', { name: 'Bold' });
    const boldHost = page.locator('lw-button').filter({ hasText: 'Bold' });

    await expect(group).toMatchAriaSnapshot(`
      - group "Text formatting":
        - button "Bold"
        - button "Italic" [pressed]
        - button "Underline"
    `);

    await bold.click();

    await expect(bold).toHaveAttribute('aria-pressed', 'true');
    await expect(boldHost).toHaveAttribute('pressed', '');
  });

  test('maps the gap scale and collapses segmented borders', async ({ page }) => {
    await mountComponent(
      page,
      `
        <div>
          <lw-button-group data-none gap="none">
            <lw-button>One</lw-button>
            <lw-button>Two</lw-button>
          </lw-button-group>
          <lw-button-group data-small gap="small">
            <lw-button>One</lw-button>
            <lw-button>Two</lw-button>
          </lw-button-group>
          <lw-button-group data-medium gap="medium">
            <lw-button>One</lw-button>
            <lw-button>Two</lw-button>
          </lw-button-group>
          <lw-button-group data-large gap="large">
            <lw-button>One</lw-button>
            <lw-button>Two</lw-button>
          </lw-button-group>
        </div>
      `,
      'lw-button-group[data-none]'
    );

    const gaps = await page.locator('lw-button-group').evaluateAll((groups) =>
      groups.map((group) => {
        const buttons = [...group.querySelectorAll('lw-button')];
        const first = buttons[0];
        const second = buttons[1];

        if (!(first instanceof HTMLElement) || !(second instanceof HTMLElement)) {
          throw new Error('Expected two button hosts');
        }

        return second.getBoundingClientRect().left - first.getBoundingClientRect().right;
      })
    );

    // Subtracting fractional DOMRect coordinates can leave a tiny rounding error in Firefox.
    expect(gaps[0]).toBeCloseTo(-1, 3);
    expect(gaps[1]).toBeCloseTo(4, 3);
    expect(gaps[2]).toBeCloseTo(8, 3);
    expect(gaps[3]).toBeCloseTo(12, 3);
  });

  test('keeps only the outside corners rounded for pill-shaped segments', async ({ page }) => {
    await mountComponent(
      page,
      `
        <lw-button-group
          data-pill
          gap="none"
          aria-label="View selection"
          style="--lw-comp-button-group-segment-border-radius: 999px"
        >
          <lw-button toggle pressed>Grid</lw-button>
          <lw-button toggle>List</lw-button>
          <lw-button toggle>Table</lw-button>
        </lw-button-group>
      `,
      'lw-button-group[data-pill]'
    );

    const radii = await page.locator('lw-button').evaluateAll((hosts) =>
      hosts.map((host) => {
        const styles = getComputedStyle(host);
        return {
          bottomLeft: styles.borderBottomLeftRadius,
          bottomRight: styles.borderBottomRightRadius,
          topLeft: styles.borderTopLeftRadius,
          topRight: styles.borderTopRightRadius
        };
      })
    );

    expect(radii).toEqual([
      { bottomLeft: '999px', bottomRight: '0px', topLeft: '999px', topRight: '0px' },
      { bottomLeft: '0px', bottomRight: '0px', topLeft: '0px', topRight: '0px' },
      { bottomLeft: '0px', bottomRight: '999px', topLeft: '0px', topRight: '999px' }
    ]);
  });

  test('stretches each native control to the tallest grouped host', async ({ page }) => {
    await mountComponent(
      page,
      `
        <lw-button-group data-stretched gap="none" aria-label="Stretched actions">
          <lw-button style="min-block-size: 4rem">Tall action</lw-button>
          <lw-button>Standard action</lw-button>
        </lw-button-group>
      `,
      'lw-button-group[data-stretched]'
    );

    const geometry = await page.locator('lw-button').evaluateAll((hosts) =>
      hosts.map((host) => {
        const button = host.shadowRoot?.querySelector('button');
        if (!(button instanceof HTMLButtonElement)) {
          throw new Error('Expected a native button');
        }

        const hostBounds = host.getBoundingClientRect();
        const buttonBounds = button.getBoundingClientRect();

        return {
          button: {
            height: buttonBounds.height,
            width: buttonBounds.width,
            x: buttonBounds.x,
            y: buttonBounds.y
          },
          host: {
            height: hostBounds.height,
            width: hostBounds.width,
            x: hostBounds.x,
            y: hostBounds.y
          }
        };
      })
    );

    expect(geometry[0]?.host.height).toBe(64);
    expect(geometry[1]?.host.height).toBe(64);
    expect(geometry[0]?.button).toEqual(geometry[0]?.host);
    expect(geometry[1]?.button).toEqual(geometry[1]?.host);
  });

  test('keeps labels unwrapped while consumers reflow whole buttons', async ({ page }) => {
    await mountComponent(
      page,
      `
        <lw-button-group
          data-responsive
          gap="small"
          aria-label="Reflowed actions"
          style="display: flex; flex-wrap: wrap; inline-size: 12rem"
        >
          <lw-button>
            <lw-icon slot="leading-icon" name="download" size="inherit"></lw-icon>
            Export report
          </lw-button>
          <lw-button>Share report</lw-button>
        </lw-button-group>
      `,
      'lw-button-group[data-responsive]'
    );

    const geometry = await page.locator('lw-button-group[data-responsive]').evaluate((group) => {
      const hosts = [...group.querySelectorAll('lw-button')];

      return {
        group: {
          clientWidth: group.clientWidth,
          scrollWidth: group.scrollWidth
        },
        buttons: hosts.map((host) => {
          const button = host.shadowRoot?.querySelector('button');
          if (!(button instanceof HTMLButtonElement)) {
            throw new Error('Expected a native button');
          }

          const hostBounds = host.getBoundingClientRect();
          const buttonBounds = button.getBoundingClientRect();

          return {
            button: {
              height: buttonBounds.height,
              width: buttonBounds.width,
              x: buttonBounds.x,
              y: buttonBounds.y
            },
            clientWidth: button.clientWidth,
            host: {
              height: hostBounds.height,
              width: hostBounds.width,
              x: hostBounds.x,
              y: hostBounds.y
            },
            minHeight: getComputedStyle(button).minHeight,
            scrollHeight: button.scrollHeight,
            scrollWidth: button.scrollWidth,
            whiteSpace: getComputedStyle(button).whiteSpace
          };
        })
      };
    });

    expect(geometry.group.scrollWidth).toBeLessThanOrEqual(geometry.group.clientWidth);
    expect(geometry.buttons[0]?.host.height).toBe(geometry.buttons[1]?.host.height);
    expect(geometry.buttons[1]?.host.y).toBeGreaterThan(geometry.buttons[0]?.host.y ?? 0);

    for (const button of geometry.buttons) {
      expect(button.button).toEqual(button.host);
      expect(button.minHeight).toBe('0px');
      expect(button.scrollHeight).toBeLessThanOrEqual(button.button.height);
      expect(button.scrollWidth).toBeLessThanOrEqual(button.clientWidth);
      expect(button.whiteSpace).toBe('nowrap');
    }
  });
});

for (const selection of ['single', 'multiple']) {
  test(selection + ' selection preserves native tab order', async ({ page }) => {
    await mountComponent(page,
      '<lw-button-group selection="' + selection + '">' +
        '<lw-button>First</lw-button><lw-button>Second</lw-button>' +
        '<lw-button disabled>Unavailable</lw-button><lw-button>Last</lw-button>' +
      '</lw-button-group>', 'lw-button-group');
    const first = page.getByRole('button', { name: 'First', exact: true });
    const second = page.getByRole('button', { name: 'Second', exact: true });
    const last = page.getByRole('button', { name: 'Last', exact: true });
    await first.focus();
    await page.keyboard.press('Tab');
    await expect(second).toBeFocused();
    await page.keyboard.press('Space');
    await expect(second).toHaveAttribute('aria-pressed', 'true');
    await page.keyboard.press('Tab');
    await expect(last).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(second).toBeFocused();
    await expect(first).not.toHaveAttribute('tabindex');
    await expect(second).not.toHaveAttribute('tabindex');
  });

  test(selection + ' selection releases buttons moved into standalone content', async ({ page }) => {
    await mountComponent(page,
      '<lw-button-group selection="' + selection + '">' +
        '<lw-button>First</lw-button><lw-button id="move-action">Copy</lw-button>' +
        '<lw-button id="move-toggle" toggle>Pin</lw-button>' +
      '</lw-button-group><div id="standalone"></div>', 'lw-button-group');
    await expect(page.locator('#move-action')).toHaveAttribute('toggle', '');
    await page.locator('#standalone').evaluate(container => {
      container.append(document.querySelector('#move-action')!, document.querySelector('#move-toggle')!);
    });
    const copy = page.getByRole('button', { name: 'Copy', exact: true });
    const pin = page.getByRole('button', { name: 'Pin', exact: true });
    await expect(page.locator('#move-action')).not.toHaveAttribute('toggle');
    await expect(page.locator('#move-toggle')).toHaveAttribute('toggle', '');
    await page.getByRole('button', { name: 'First', exact: true }).focus();
    await page.keyboard.press('Tab');
    await expect(copy).toBeFocused();
    await page.keyboard.press('Space');
    await expect(copy).not.toHaveAttribute('aria-pressed');
    await expect(page.locator('#move-action')).not.toHaveAttribute('pressed');
    await page.keyboard.press('Tab');
    await expect(pin).toBeFocused();
    await page.keyboard.press('Space');
    await expect(pin).toHaveAttribute('aria-pressed', 'true');

    await page.locator('lw-button-group').evaluate(group => {
      group.append(document.querySelector('#move-action')!);
    });
    await expect(page.locator('#move-action')).toHaveAttribute('toggle', '');
    await copy.click();
    await expect(copy).toHaveAttribute('aria-pressed', 'true');
  });
}

test('button groups preserve consumer state across selection changes and reconnection', async ({ page }) => {
  await mountComponent(page,
    '<lw-button-group><lw-button>Copy</lw-button><lw-button toggle>Pin</lw-button></lw-button-group>',
    'lw-button-group');
  const group = await page.locator('lw-button-group').elementHandle();
  const copy = page.getByRole('button', { name: 'Copy', exact: true });
  const pin = page.getByRole('button', { name: 'Pin', exact: true });
  await pin.evaluate(button => button.setAttribute('tabindex', '-1'));
  await group!.evaluate(element => element.setAttribute('selection', 'multiple'));
  await expect(copy).toHaveAttribute('aria-pressed', 'false');
  await expect(pin).toHaveAttribute('tabindex', '-1');

  await group!.evaluate(element => element.remove());
  await expect.poll(() => group!.evaluate(element =>
    Array.from(element.children).map(button => button.hasAttribute('toggle'))
  )).toEqual([false, true]);
  await group!.evaluate(element => document.querySelector('[data-component-fixture]')!.append(element));
  await expect(copy).toHaveAttribute('aria-pressed', 'false');
  await expect(pin).toHaveAttribute('tabindex', '-1');

  await group!.evaluate(element => element.setAttribute('selection', 'none'));
  await expect(copy).not.toHaveAttribute('aria-pressed');
  await expect(pin).toHaveAttribute('aria-pressed', 'false');
  await expect(pin).toHaveAttribute('tabindex', '-1');
});
