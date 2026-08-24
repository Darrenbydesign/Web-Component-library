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
});
