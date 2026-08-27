import { expect, test } from '@playwright/test';

import { mountComponent } from './mount-component';

test.describe('lw-table', () => {
  test('preserves native semantics while exposing controlled data-table requests and selection', async ({ page }) => {
    await mountComponent(page, `
      <lw-table id="release-table" variant="data" striped sortable filterable selection="multiple">
        <label for="release-filter">Filter releases</label>
        <input id="release-filter" type="search" data-lw-table-filter />
        <output data-lw-table-selection-status>0 selected</output>
        <table>
          <caption>Quarterly component releases</caption>
          <thead>
            <tr>
              <th scope="col" data-type="selection"><input type="checkbox" data-lw-table-select-all aria-label="Select all releases" /></th>
              <th scope="col"><button type="button" data-lw-table-sort data-sort-key="component">Component</button></th>
              <th scope="col" data-type="number"><button type="button" data-lw-table-sort data-sort-key="tests">Tests</button></th>
              <th scope="col" data-type="actions">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr><td><input type="checkbox" data-lw-table-select-row value="beta" aria-label="Select Beta" /></td><th scope="row">Beta</th><td>12</td><td><button type="button">Open Beta</button></td></tr>
            <tr><td><input type="checkbox" data-lw-table-select-row value="alpha" aria-label="Select Alpha" /></td><th scope="row">Alpha</th><td>4</td><td><button type="button">Open Alpha</button></td></tr>
            <tr><td><input type="checkbox" data-lw-table-select-row value="gamma" aria-label="Select Gamma" /></td><th scope="row">Gamma</th><td>8</td><td><button type="button">Open Gamma</button></td></tr>
          </tbody>
        </table>
      </lw-table>
    `, 'lw-table');

    const table = page.getByRole('table', { name: 'Quarterly component releases' });
    await expect(page.locator('#release-table')).toHaveAttribute('variant', 'data');
    await expect(table).toBeVisible();
    await expect(table.getByRole('columnheader')).toHaveCount(4);
    await expect(table.getByRole('rowheader')).toHaveCount(3);
    await expect(page.getByRole('button', { name: 'Open Alpha' })).toBeVisible();

    await page.getByRole('button', { name: 'Tests' }).click();
    await expect(table.getByRole('columnheader', { name: 'Tests' })).toHaveAttribute('aria-sort', 'ascending');
    await expect(table.locator('tbody > tr > th[scope="row"]').allTextContents())
      .resolves.toEqual(['Beta', 'Alpha', 'Gamma']);

    await page.getByRole('button', { name: 'Tests' }).click();
    await expect(table.getByRole('columnheader', { name: 'Tests' })).toHaveAttribute('aria-sort', 'descending');
    await expect(table.locator('tbody > tr > th[scope="row"]').allTextContents())
      .resolves.toEqual(['Beta', 'Alpha', 'Gamma']);

    await page.getByRole('searchbox', { name: 'Filter releases' }).fill('gamma');
    await expect(table.locator('tbody > tr:visible')).toHaveCount(3);

    await page.getByRole('checkbox', { name: 'Select Alpha' }).check();
    await expect(page.locator('[data-lw-table-selection-status]')).toHaveText('1 selected');
    await expect(page.getByRole('checkbox', { name: 'Select all releases' })).toHaveJSProperty('indeterminate', true);

    await page.getByRole('checkbox', { name: 'Select all releases' }).check();
    await expect(table.locator('[data-lw-table-select-row]:checked')).toHaveCount(3);
    await expect(page.locator('[data-lw-table-selection-status]')).toHaveText('3 selected');
  });

  test('uses density and data types for alignment in light and dark themes', async ({ page }) => {
    await mountComponent(page, `
      <div style="color-scheme: light">
        <lw-table data-density="compact" density="compact" sortable>
          <table>
            <thead><tr><th>Item</th><th data-type="currency"><button data-lw-table-sort>Amount</button></th><th data-type="status">State</th></tr></thead>
            <tbody><tr><th scope="row">Alpha</th><td>$12,400</td><td><lw-tag variant="badge">Ready</lw-tag></td></tr></tbody>
          </table>
        </lw-table>
        <lw-table data-density="spacious" density="spacious" color-scheme="dark">
          <table>
            <thead><tr><th>Item</th><th data-type="currency">Amount</th><th data-type="actions">Actions</th></tr></thead>
            <tbody><tr><th scope="row">Beta</th><td>$9,800</td><td><button type="button">Open</button></td></tr></tbody>
          </table>
        </lw-table>
      </div>
    `, 'lw-table[data-density="compact"]');

    const compactCell = page.locator('lw-table[data-density="compact"] tbody td').first();
    const spaciousCell = page.locator('lw-table[data-density="spacious"] tbody td').first();
    const currencyCell = page.locator('lw-table[data-density="compact"] tbody td').first();
    const statusCell = page.locator('lw-table[data-density="compact"] tbody td').nth(1);
    const actionCell = page.locator('lw-table[data-density="spacious"] tbody td').nth(1);

    const styles = await Promise.all([
      compactCell.evaluate((cell) => getComputedStyle(cell).paddingBlockStart),
      spaciousCell.evaluate((cell) => getComputedStyle(cell).paddingBlockStart),
      currencyCell.evaluate((cell) => ({
        numeric: getComputedStyle(cell).fontVariantNumeric,
        textAlign: getComputedStyle(cell).textAlign
      })),
      statusCell.evaluate((cell) => getComputedStyle(cell).textAlign),
      actionCell.evaluate((cell) => getComputedStyle(cell).textAlign),
      page.locator('lw-table[data-density="compact"] thead th').nth(1).evaluate((cell) => ({
        textAlign: getComputedStyle(cell).textAlign,
        sortAlignment: getComputedStyle(cell.querySelector('[data-lw-table-sort]')!).justifyContent
      })),
      page.locator('lw-table[data-density="compact"] thead th').nth(2).evaluate((cell) => getComputedStyle(cell).textAlign),
      page.locator('lw-table[data-density="spacious"]').evaluate((host) => ({
        background: getComputedStyle(host).backgroundColor,
        colorScheme: getComputedStyle(host).colorScheme
      }))
    ]);

    expect(Number.parseFloat(styles[1] as string)).toBeGreaterThan(Number.parseFloat(styles[0] as string));
    expect(styles[2]).toMatchObject({ numeric: 'oldstyle-nums tabular-nums', textAlign: 'end' });
    expect(styles[3]).toBe('center');
    expect(styles[4]).toBe('center');
    expect(styles[5]).toEqual({ textAlign: 'end', sortAlignment: 'flex-end' });
    expect(styles[6]).toBe('center');
    expect(styles[7]).toMatchObject({ colorScheme: 'dark' });
    expect((styles[7] as { background: string }).background).not.toBe('rgba(0, 0, 0, 0)');
  });

  test('shifts the same native table into labeled records in a narrow container', async ({ page }) => {
    await mountComponent(page, `
      <div style="inline-size: 28rem; max-inline-size: 100%">
        <lw-table responsive striped>
          <table>
            <caption>Release owners</caption>
            <thead>
              <tr><th scope="col">Component</th><th scope="col">Owner</th><th scope="col" data-type="actions">Actions</th></tr>
            </thead>
            <tbody>
              <tr><th scope="row">Table</th><td>Design systems</td><td><button type="button">Open table</button></td></tr>
              <tr><th scope="row">Select</th><td>Forms</td><td><button type="button">Open select</button></td></tr>
            </tbody>
          </table>
        </lw-table>
      </div>
    `, 'lw-table');

    const host = page.locator('lw-table');
    const table = page.getByRole('table', { name: 'Release owners' });
    const firstDataCell = table.locator('tbody td').first();

    await expect(table).toBeVisible();
    await expect(table.getByRole('rowheader')).toHaveCount(2);
    await expect(table.getByRole('rowheader', { name: 'Table', exact: true })).toBeVisible();
    await expect(table.getByRole('cell', { name: 'Design systems', exact: true })).toBeVisible();
    await expect(table).toHaveAttribute('role', 'table');
    await expect(table.locator('tbody')).toHaveAttribute('role', 'rowgroup');
    await expect(table.locator('tbody tr').first()).toHaveAttribute('role', 'row');
    await expect(firstDataCell).toHaveAttribute('role', 'cell');
    await expect(firstDataCell).toHaveAttribute('data-label', 'Owner');
    await expect(page.getByRole('button', { name: 'Open table' })).toBeVisible();

    const layout = await host.evaluate((element) => ({
      hostWidth: element.getBoundingClientRect().width,
      pageWidth: document.documentElement.clientWidth,
      scrollWidth: document.documentElement.scrollWidth,
      tableDisplay: getComputedStyle(element.querySelector('table')!).display,
      rowDisplay: getComputedStyle(element.querySelector('tbody tr')!).display,
      headerClip: getComputedStyle(element.querySelector('thead')!).clipPath
    }));

    expect(layout.hostWidth).toBeLessThanOrEqual(448);
    expect(layout.scrollWidth).toBeLessThanOrEqual(layout.pageWidth);
    expect(layout.tableDisplay).toBe('grid');
    expect(layout.rowDisplay).toBe('grid');
    expect(layout.headerClip).toBe('inset(50%)');
  });

  test('demonstrates core filtering, sorting, selection, actions, and inherited dark mode in the catalog', async ({ page }) => {
    await page.goto('/');

    const section = page.locator('#data-display');
    const host = section.locator('#component-inventory');
    await expect(host).toHaveAttribute('variant', 'data');
    const table = section.getByRole('table', { name: 'Component release inventory' });
    const allFilter = section.getByRole('button', { name: 'All', exact: true });
    const readyFilter = section.getByRole('button', { name: 'Ready', exact: true });
    const search = section.getByRole('searchbox', { name: 'Filter component inventory' });

    await expect(table.locator('thead [data-lw-table-sort]')).toHaveCount(5);
    await expect(allFilter).toHaveAttribute('aria-pressed', 'true');

    await readyFilter.click();
    await expect(readyFilter).toHaveAttribute('aria-pressed', 'true');
    await expect(allFilter).toHaveAttribute('aria-pressed', 'false');
    await expect(table.locator('tbody > tr:visible')).toHaveCount(2);
    await expect(section.locator('[data-lw-table-filter-status]')).toHaveText('2 of 4 rows shown.');

    await search.fill('navigation');
    await expect(table.locator('tbody > tr:visible')).toHaveCount(1);
    await expect(table.getByRole('rowheader', { name: 'Site navigation' })).toBeVisible();
    await expect(section.locator('[data-lw-table-filter-status]')).toHaveText('1 of 4 rows shown.');
    await expect(table.getByRole('button', { name: 'Review' })).toBeVisible();

    await page.setViewportSize({ width: 390, height: 844 });
    await expect(table.locator('tbody > tr:visible')).toHaveCount(1);
    await section.getByRole('combobox', { name: 'Sort component inventory' }).selectOption('4:descending');
    await expect(table.getByRole('columnheader', { name: 'Monthly value' }))
      .toHaveAttribute('aria-sort', 'descending');
    await page.setViewportSize({ width: 1440, height: 1000 });

    await search.fill('');
    await expect(table.locator('tbody > tr:visible')).toHaveCount(2);
    await allFilter.click();
    await expect(table.locator('tbody > tr:visible')).toHaveCount(4);

    await table.getByRole('button', { name: 'Monthly value' }).click();
    await expect(table.locator('tbody > tr > th[scope="row"]').allInnerTexts())
      .resolves.toEqual(['Toast region', 'Button group', 'Form group', 'Site navigation']);

    await table.getByRole('checkbox', { name: 'Select Form group' }).check();
    await expect(section.locator('[data-lw-table-selection-status]')).toHaveText('1 selected');
    const bulkActions = section.locator('[data-lw-table-bulk-action]');
    await expect(bulkActions).toHaveCount(2);
    await expect(bulkActions.first()).not.toHaveAttribute('disabled');
    await expect(bulkActions.nth(1)).not.toHaveAttribute('disabled');

    await section.getByRole('button', { name: 'Export selected' }).click();
    await expect(section.locator('[data-lw-table-action-status]'))
      .toHaveText('Export requested for Form group.');

    await table.getByRole('checkbox', { name: 'Select all components' }).check();
    await expect(section.locator('[data-lw-table-selection-status]')).toHaveText('4 selected');
    await section.getByRole('button', { name: 'Archive selected' }).click();
    await expect(section.locator('[data-lw-table-action-status]'))
      .toHaveText('Archive requested for 4 components.');

    const buttonGroupRow = table.locator(
      'tbody > tr:has([data-lw-table-select-row][value="button-group"])'
    );
    await buttonGroupRow.getByRole('button', { name: 'Review' }).click();
    await expect(section.locator('[data-lw-table-action-status]'))
      .toHaveText('Review requested for Button group.');

    await page.getByRole('button', { name: 'Use dark mode' }).click();
    await expect(section.locator('lw-table').first()).toHaveCSS('color-scheme', 'dark');
  });
});
