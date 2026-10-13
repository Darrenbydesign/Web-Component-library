import { expect, test } from '@playwright/test';

import { mountComponent } from './mount-component';

test.describe('lw-form-control native input types', () => {
  test('submits selected files and color values through the form-associated host', async ({ page }) => {
    await mountComponent(
      page,
      `<form id="upload-form">
        <lw-form-control name="attachment" type="file" accept="text/plain"></lw-form-control>
        <lw-form-control name="accent" type="color" value="#6750a4"></lw-form-control>
      </form>`,
      'lw-form-control[type="file"]',
    );

    await page
      .locator('lw-form-control[type="file"]')
      .locator('input')
      .setInputFiles({ name: 'notes.txt', mimeType: 'text/plain', buffer: Buffer.from('notes') });

    const entries = await page.evaluate(() =>
      Array.from(new FormData(document.querySelector('#upload-form') as HTMLFormElement)).map(
        ([name, value]) => [name, value instanceof File ? value.name : value],
      ),
    );

    expect(entries).toContainEqual(['attachment', 'notes.txt']);
    expect(entries).toContainEqual(['accent', '#6750a4']);
  });

  test('runs native picker activation when modular labels are selected', async ({ page }) => {
    await mountComponent(
      page,
      `<lw-form-group for="attachment-control">
        <lw-label>Attachment</lw-label>
        <lw-form-control id="attachment-control" type="file"></lw-form-control>
      </lw-form-group>
      <lw-form-group for="accent-control">
        <lw-label>Accent</lw-label>
        <lw-form-control id="accent-control" type="color"></lw-form-control>
      </lw-form-group>`,
      'lw-form-control[type="file"]',
    );

    const fileInput = page.locator('lw-form-control[type="file"]').locator('input');
    await fileInput.evaluate((input) => {
      input.dataset.activationCount = '0';
      (input as HTMLInputElement).showPicker = () => {
        input.dataset.activationCount = String(Number(input.dataset.activationCount) + 1);
      };
    });
    await page.locator('lw-label').filter({ hasText: 'Attachment' }).click();

    await expect(fileInput).toBeFocused();
    await expect(fileInput).toHaveAttribute('data-activation-count', '1');

    const colorInput = page.locator('lw-form-control[type="color"]').locator('input');
    await colorInput.evaluate((input) => {
      input.dataset.activationCount = '0';
      (input as HTMLInputElement).showPicker = () => {
        input.dataset.activationCount = String(Number(input.dataset.activationCount) + 1);
      };
    });
    await page.locator('lw-label').filter({ hasText: 'Accent' }).click();

    await expect(colorInput).toBeFocused();
    await expect(colorInput).toHaveAttribute('data-activation-count', '1');
  });

  test('uses a consumer-owned datalist for editable autocomplete suggestions', async ({ page }) => {
    await mountComponent(
      page,
      `<div>
        <lw-form-group for="framework-control">
          <lw-label>Framework</lw-label>
          <lw-form-control
            id="framework-control"
            name="framework"
            type="text"
            list="framework-options"
          >
            <datalist id="framework-options">
              <option value="Lit"></option>
              <option value="FAST"></option>
              <option value="Stencil"></option>
            </datalist>
          </lw-form-control>
          <lw-message>Choose a suggestion or enter another framework.</lw-message>
        </lw-form-group>
      </div>`,
      'lw-form-control[list]',
    );

    const input = page.getByRole('combobox', { name: 'Framework' });
    await input.fill('Lit');
    await expect(page.locator('lw-form-control')).toHaveAttribute('value', 'Lit');

    const association = await page.locator('lw-form-control').evaluate((host) => {
      const control = host.shadowRoot?.querySelector('input');
      const datalist = host.shadowRoot?.querySelector('datalist');
      return {
        list: control?.getAttribute('list'),
        listId: datalist?.id,
        values: [...(datalist?.options ?? [])].map((option) => option.value),
      };
    });

    expect(association.list).toBe(association.listId);
    expect(association.values).toEqual(['Lit', 'FAST', 'Stencil']);
  });
});
