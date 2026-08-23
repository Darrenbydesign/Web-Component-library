import { expect, test } from '@playwright/test';
import { mountComponent } from './mount-component';

test.describe('lw-textarea', () => {
  test('coordinates form-group labeling, validation, focus, and submission', async ({ page }) => {
    await mountComponent(page, `
      <form data-form>
        <lw-form-group for="notes">
          <lw-label>Release notes</lw-label>
          <lw-textarea id="notes" name="notes" rows="5" minlength="4" maxlength="80" required></lw-textarea>
          <lw-message>Enter at least four characters.</lw-message>
        </lw-form-group>
        <button type="submit">Save</button>
      </form>
    `, 'lw-textarea');

    const host = page.locator('lw-textarea');
    const control = page.getByRole('textbox', { name: 'Release notes' });
    await expect(control).toHaveAccessibleDescription('Enter at least four characters.');
    await expect(control).toHaveAttribute('rows', '5');
    await expect(control).toHaveAttribute('minlength', '4');
    await expect(control).toHaveAttribute('maxlength', '80');

    await page.locator('lw-label').click();
    await expect(control).toBeFocused();
    await page.getByRole('button', { name: 'Save' }).click();
    await expect(host).toHaveAttribute('data-invalid', '');
    await expect(control).toBeFocused();

    await control.fill('Ready for review');
    await control.blur();
    await expect(host).not.toHaveAttribute('data-invalid', '');
    await expect(host).toHaveJSProperty('value', 'Ready for review');
    await expect.poll(() => page.locator('[data-form]').evaluate((form) => new FormData(form as HTMLFormElement).get('notes')))
      .toBe('Ready for review');
  });

  test('restores the initial value on reset and applies resize behavior', async ({ page }) => {
    await mountComponent(page, `
      <form>
        <lw-textarea name="summary" value="Initial summary" resize="none"></lw-textarea>
        <button type="reset">Reset</button>
      </form>
    `, 'lw-textarea');

    const host = page.locator('lw-textarea');
    const control = page.getByRole('textbox');
    await expect(control).toHaveValue('Initial summary');
    await expect(control).toHaveCSS('resize', 'none');
    await control.fill('Changed summary');
    await page.getByRole('button', { name: 'Reset' }).click();
    await expect(control).toHaveValue('Initial summary');
    await expect(host).toHaveJSProperty('value', 'Initial summary');
  });
});
