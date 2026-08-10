import { expect, test } from '@playwright/test';
import { mountComponent } from './mount-component';

test.describe('button group', () => {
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
        const first = buttons[0]?.shadowRoot?.querySelector('button');
        const second = buttons[1]?.shadowRoot?.querySelector('button');

        if (!(first instanceof HTMLButtonElement) || !(second instanceof HTMLButtonElement)) {
          throw new Error('Expected two rendered buttons');
        }

        return second.getBoundingClientRect().left - first.getBoundingClientRect().right;
      })
    );

    expect(gaps[0]).toBe(-1);
    expect(gaps[1]).toBe(4);
    expect(gaps[2]).toBe(8);
    expect(gaps[3]).toBe(12);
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
        const button = host.shadowRoot?.querySelector('button');
        if (!(button instanceof HTMLButtonElement)) {
          throw new Error('Expected a rendered button');
        }

        const styles = getComputedStyle(button);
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
});
