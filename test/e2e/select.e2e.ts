import { expect, test } from '@playwright/test';
import { mountComponent } from './mount-component';

test.describe('lw-select', () => {
  test('coordinates slotted options with native focus, validation, and form submission', async ({ page }) => {
    await mountComponent(page, `
      <form data-select-form>
        <lw-form-group for="channel">
          <lw-label>Release channel</lw-label>
          <lw-select id="channel" name="channel" required data-select>
            <option value="">Choose a channel</option>
            <optgroup label="Supported">
              <option value="stable">Stable</option>
              <option value="preview">Preview</option>
            </optgroup>
          </lw-select>
          <lw-message>Choose one channel.</lw-message>
        </lw-form-group>
        <button type="submit">Save</button>
      </form>
    `, 'lw-select[data-select]');

    const host = page.locator('lw-select');
    const select = page.getByRole('combobox', { name: 'Release channel' });

    await expect(select).toMatchAriaSnapshot(`
      - combobox "Release channel"
    `);
    await expect(select).toHaveAccessibleDescription('Choose one channel.');
    await expect(host.locator(':scope > option')).toHaveCount(1);
    await expect(page.locator('lw-label')).toHaveAttribute('for', 'channel');
    await expect(page.locator('lw-label')).toHaveAttribute('slot', 'label');
    await expect(page.locator('lw-message')).toHaveAttribute('slot', 'message');

    await page.locator('lw-label').click();
    await expect(select).toBeFocused();

    await page.getByRole('button', { name: 'Save' }).click();
    await expect(host).toHaveAttribute('data-invalid', '');
    await expect(select).toBeFocused();

    await select.selectOption('preview');
    await expect(host).not.toHaveAttribute('data-invalid', '');
    await expect(host).toHaveJSProperty('value', 'preview');

    const state = await host.evaluate((element) => {
      const selected = element.querySelector('option[value="preview"]') as HTMLOptionElement;
      const form = element.closest('form')!;
      return {
        sourceSelected: selected.selected,
        submitted: new FormData(form).get('channel')
      };
    });
    expect(state).toEqual({ sourceSelected: true, submitted: 'preview' });
  });

  test('submits repeated values and retains disabled, optgroup, and reset behavior', async ({ page }) => {
    await mountComponent(page, `
      <form data-select-states>
        <lw-form-group for="topics">
          <lw-label>Topics</lw-label>
          <lw-select id="topics" name="topics" multiple size="4" data-multiple>
            <optgroup label="Documentation">
              <option value="a11y" selected>Accessibility</option>
              <option value="tokens">Tokens</option>
            </optgroup>
            <option value="testing" selected>Testing</option>
          </lw-select>
        </lw-form-group>
        <lw-form-group for="environment">
          <lw-label>Environment</lw-label>
          <lw-select id="environment" disabled>
            <option>Production</option>
          </lw-select>
        </lw-form-group>
        <button type="reset">Reset</button>
      </form>
    `, 'lw-select[data-multiple]');

    const topics = page.getByRole('listbox', { name: 'Topics' });
    const environment = page.getByRole('combobox', { name: 'Environment' });
    const documentation = topics.locator('optgroup[label="Documentation"]');

    await expect(topics).toBeVisible();
    await expect(environment).toBeDisabled();
    await expect(documentation.locator('option')).toHaveText(['Accessibility', 'Tokens']);

    const initialValues = await page.locator('[data-select-states]').evaluate((form) =>
      new FormData(form as HTMLFormElement).getAll('topics')
    );
    expect(initialValues).toEqual(['a11y', 'testing']);

    await topics.selectOption(['tokens']);
    await page.getByRole('button', { name: 'Reset' }).click();
    await expect(topics.locator('option:checked')).toHaveText(['Accessibility', 'Testing']);
  });

  test('recognizes dynamically slotted options and delegates programmatic focus', async ({ page }) => {
    await mountComponent(page, `
      <lw-form-group for="component">
        <lw-label>Component</lw-label>
        <lw-select id="component" name="component" data-dynamic>
          <option value="button">Button</option>
        </lw-select>
      </lw-form-group>
    `, 'lw-select[data-dynamic]');

    const host = page.locator('lw-select');
    const select = page.getByRole('combobox', { name: 'Component' });

    await host.evaluate((element) => {
      const option = document.createElement('option');
      option.value = 'select';
      option.textContent = 'Select';
      element.append(option);
      element.focus();
    });

    await expect(select.getByRole('option')).toHaveText(['Button', 'Select']);
    await expect(select).toBeFocused();
    await select.selectOption('select');
    await expect(host).toHaveJSProperty('value', 'select');
  });

  test('progressively enhances rich options with the customizable-select platform', async ({ page }) => {
    await mountComponent(page, `
      <style>
        lw-select::part(option-icon) { color: rgb(196, 24, 24); }
      </style>
      <form>
        <lw-form-group for="custom-channel">
          <lw-label>Release channel</lw-label>
          <lw-select id="custom-channel" name="channel" customizable>
            <option value="stable" selected>
              <span part="option-icon" data-picker-only aria-hidden="true">✓</span>
              <span part="option-label">Stable</span>
            </option>
            <option value="preview">
              <span part="option-icon" data-picker-only aria-hidden="true">◐</span>
              <span part="option-label">Preview</span>
              <small data-picker-only>Early access</small>
            </option>
          </lw-select>
        </lw-form-group>
      </form>
    `, 'lw-select');

    const host = page.locator('lw-select');
    const select = page.getByRole('combobox', { name: 'Release channel' });
    const enhanced = await page.evaluate(() => CSS.supports('appearance', 'base-select'));

    if (enhanced) {
      await expect(select).toHaveCSS('appearance', 'base-select');
      await expect(select.locator('button:first-child selectedcontent')).toHaveCount(1);
      await expect(select.locator('option [part~="option-icon"]').first()).toHaveCSS('color', 'rgb(196, 24, 24)');
    } else {
      await expect(select.locator('button, selectedcontent, option *')).toHaveCount(0);
      await expect(select.locator('option')).toHaveText(['Stable', 'Preview']);
    }

    await select.selectOption('preview');
    await expect(select).toHaveValue('preview');
    await expect(host).toHaveJSProperty('value', 'preview');
    expect(await page.locator('form').evaluate((form: HTMLFormElement) => new FormData(form).get('channel'))).toBe('preview');
    expect(await host.evaluate((el) => el.querySelector('option[value="preview"] small')?.textContent))
      .toBe('Early access');

    if (enhanced) {
      await expect(select.locator('selectedcontent [part="option-label"]')).toHaveText('Preview');
      await expect(select.locator('selectedcontent [data-picker-only]:visible')).toHaveCount(0);
    }
  });

  test('reflows without horizontal overflow in a narrow container', async ({ page }) => {
    await mountComponent(page, `
      <div style="inline-size: 16rem">
        <lw-form-group for="narrow-component">
          <lw-label>Component</lw-label>
          <lw-select id="narrow-component" data-narrow style="inline-size: 100%; min-inline-size: 0">
            <option>A component option with a deliberately long label</option>
          </lw-select>
        </lw-form-group>
      </div>
    `, 'lw-select[data-narrow]');

    const geometry = await page.locator('lw-select').evaluate((host) => {
      const select = host.shadowRoot?.querySelector('select');
      if (!(select instanceof HTMLSelectElement)) throw new Error('Missing internal native select');

      return {
        selectRight: select.getBoundingClientRect().right,
        hostRight: host.getBoundingClientRect().right,
        documentWidth: document.documentElement.scrollWidth,
        viewportWidth: document.documentElement.clientWidth
      };
    });

    expect(geometry.selectRight).toBeLessThanOrEqual(geometry.hostRight);
    expect(geometry.documentWidth).toBeLessThanOrEqual(geometry.viewportWidth);
  });
});
