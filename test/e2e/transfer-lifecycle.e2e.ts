import { expect, test } from '@playwright/test';
import { mountComponent } from './mount-component';
import { tabsToNativeLinks } from './native-tab';

test('promoting a collapsed side navigation list restores native keyboard access', async ({ page }) => {
  await mountComponent(page, `
    <lw-side-nav>
      <lw-side-nav-item collapsible>
        <button aria-expanded="true">Projects</button>
        <lw-side-nav-list>
          <lw-side-nav-item><a href="#active">Active projects</a></lw-side-nav-item>
        </lw-side-nav-list>
      </lw-side-nav-item>
    </lw-side-nav>
    <button id="after">After</button>
  `, 'lw-side-nav');
  const button = page.getByRole('button', { name: 'Projects' });
  const link = page.getByRole('link', { name: 'Active projects' });
  await expect(button).toHaveAttribute('aria-expanded', 'false');
  await expect(button).toHaveAttribute('type', 'button');
  await expect(link).toBeHidden();

  await page.locator('lw-side-nav').evaluate(nav => nav.append(nav.querySelector('lw-side-nav-list')!));
  await expect(link).toBeVisible();
  const tabsToLinks = await tabsToNativeLinks(page);
  await expect(link).not.toHaveAttribute('tabindex');
  await button.focus();
  if (tabsToLinks) {
    await page.keyboard.press('Tab');
    await expect(link).toBeFocused();
  }
  await page.keyboard.press('Tab');
  await expect(page.locator('#after')).toBeFocused();

  await button.evaluate(control => document.querySelector('#after')!.after(control));
  await expect(button).toHaveAttribute('aria-expanded', 'true');
  await expect(button).not.toHaveAttribute('type');
});

test('transferred rows get one current responsive label and release generated metadata', async ({ page }) => {
  await mountComponent(page, `
    <lw-table id="prices" responsive striped selection="multiple">
      <table>
        <thead><tr><th data-type="currency">Price</th><th>Units</th></tr></thead>
        <tbody><tr id="item">
          <td>500</td>
          <td data-label="Quantity" data-type="number"><input type="checkbox" data-lw-table-select-row checked></td>
        </tr></tbody>
      </table>
    </lw-table>
    <lw-table id="totals" responsive>
      <table><thead><tr><th>Total</th><th>Count</th></tr></thead><tbody></tbody></table>
    </lw-table>
    <table id="plain"><tbody></tbody></table>
  `, '#prices');

  const row = page.locator('#item');
  const amount = row.locator('td').first();
  const quantity = row.locator('td').last();
  await expect(amount).toHaveAttribute('data-label', 'Price');
  await expect(row).toHaveAttribute('data-lw-table-stripe', 'odd');
  await expect(row).toHaveAttribute('data-lw-table-selected', '');

  await page.locator('#totals').evaluate(destination => {
    destination.querySelector('tbody')!.append(document.querySelector('#item')!);
    // Exercise the consumer's synchronous refresh before either mutation observer fires.
    (destination as HTMLElement & { refresh(): void }).refresh();
  });
  await expect(amount.locator('[data-lw-table-label]')).toHaveText(['Total']);
  await expect(amount).toHaveAttribute('data-label', 'Total');
  await expect(amount).not.toHaveAttribute('data-type');
  await expect(row).not.toHaveAttribute('data-lw-table-stripe');
  await expect(row).not.toHaveAttribute('data-lw-table-selected');
  await expect(quantity.locator('[data-lw-table-label]')).toHaveText(['Quantity']);

  await row.evaluate(element => document.querySelector('#plain tbody')!.append(element));
  await expect(row.locator('[data-lw-table-label]')).toHaveCount(0);
  await expect(amount).toHaveText('500');
  await expect(amount).not.toHaveAttribute('data-label');
  await expect(amount).not.toHaveAttribute('role');
  await expect(quantity).toHaveAttribute('data-label', 'Quantity');
  await expect(quantity).toHaveAttribute('data-type', 'number');
  await expect(quantity.getByRole('checkbox')).toBeChecked();
});

test('moving a single cell and reconnecting a table preserves the new column context', async ({ page }) => {
  await mountComponent(page, `
    <lw-table responsive>
      <table>
        <thead><tr><th>From</th><th>To</th></tr></thead>
        <tbody><tr><td id="moved">Chicago</td><td>Denver</td></tr></tbody>
      </table>
    </lw-table>
  `, 'lw-table');
  const cell = page.locator('#moved');
  await expect(cell).toHaveAttribute('data-label', 'From');
  await cell.evaluate(element => element.parentElement!.append(element));
  await expect(cell).toHaveAttribute('data-label', 'To');
  await page.locator('lw-table').evaluate(host => {
    const parent = host.parentElement!;
    host.remove();
    host.querySelector('thead th:last-child')!.textContent = 'Destination';
    parent.append(host);
  });
  await expect(cell.locator('[data-lw-table-label]')).toHaveText(['Destination']);
  await expect(cell).toHaveAttribute('data-label', 'Destination');
});
