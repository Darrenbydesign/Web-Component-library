import { expect, test } from '@playwright/test';
import { mountComponent } from './mount-component';

test('a tooltip restores trigger descriptions and can reopen after a move', async ({ page }) => {
  await mountComponent(page, `
    <span id="help">Account settings</span>
    <lw-tooltip content="More information"><button slot="tooltip-trigger" aria-describedby="help">Help</button></lw-tooltip>
    <button id="other">Other</button>
  `, 'lw-tooltip');

  const tooltip = page.locator('lw-tooltip');
  const trigger = page.getByRole('button', { name: 'Help', exact: true });
  await expect(trigger).toHaveAccessibleDescription('Account settings More information');
  await trigger.focus();
  await expect(page.getByRole('tooltip')).toBeVisible();
  await tooltip.evaluate(host => host.parentElement!.append(host));
  await expect(tooltip).not.toHaveAttribute('open');
  await page.locator('#other').focus();
  await trigger.focus();
  await expect(page.getByRole('tooltip')).toBeVisible();
  await expect(trigger).toHaveAccessibleDescription('Account settings More information');

  await trigger.evaluate(button => {
    button.closest('main')!.append(button);
    button.removeAttribute('slot');
  });
  await expect(trigger).toHaveAttribute('aria-describedby', 'help');
  await expect(trigger).toHaveAccessibleDescription('Account settings');
  await expect(page.getByRole('tooltip')).toBeHidden();
});

test('tooltip descriptions follow slotted text without discarding later author edits', async ({ page }) => {
  await mountComponent(page, `
    <span id="later">Updated help</span>
    <lw-tooltip><button slot="tooltip-trigger">Details</button><span id="copy">Original</span></lw-tooltip>
  `, 'lw-tooltip');
  const button = page.getByRole('button', { name: 'Details' });
  await expect(button).toHaveAccessibleDescription('Original');
  await page.locator('#copy').evaluate(span => { span.textContent = 'Changed'; });
  await expect(button).toHaveAccessibleDescription('Changed');
  await button.evaluate(trigger => {
    trigger.setAttribute('aria-describedby', 'later');
    trigger.closest('main')!.append(trigger);
    trigger.removeAttribute('slot');
  });
  await expect(button).toHaveAccessibleDescription('Updated help');
});

test('a native alert trigger returns to its original popover after ownership transfers', async ({ page }) => {
  await mountComponent(page, `
    <div id="original" popover>Original content</div>
    <lw-alert id="first">
      <button slot="alert-trigger" popovertarget="original" popovertargetaction="show">Open</button>
      First alert
    </lw-alert>
    <lw-alert id="second">Second alert</lw-alert>
  `, '#first');
  const button = page.getByRole('button', { name: 'Open' });
  await expect(button).toHaveAttribute('popovertargetaction', 'toggle');
  await button.evaluate(trigger => document.querySelector('#second')!.append(trigger));
  await button.click();
  await expect(page.locator('#second [popover]')).toBeVisible();
  await expect(page.locator('#original')).toBeHidden();

  await button.evaluate(trigger => {
    trigger.closest('main')!.append(trigger);
    trigger.removeAttribute('slot');
  });
  await expect(button).toHaveAttribute('popovertarget', 'original');
  await expect(button).toHaveAttribute('popovertargetaction', 'show');
  await button.click();
  await expect(page.locator('#original')).toBeVisible();
});

test('releasing an alert respects updated popover attributes', async ({ page }) => {
  await mountComponent(page, `
    <lw-alert><input type="button" value="Open" slot="alert-trigger"></lw-alert>
    <div id="later" popover>New content</div>
  `, 'lw-alert');
  const trigger = page.getByRole('button', { name: 'Open' });
  await expect(trigger).toHaveAttribute('popovertargetaction', 'toggle');
  await trigger.evaluate(input => {
    input.setAttribute('popovertarget', 'later');
    input.setAttribute('popovertargetaction', 'show');
    input.closest('main')!.append(input);
    input.removeAttribute('slot');
  });
  await expect(trigger).toHaveAttribute('popovertarget', 'later');
  await expect(trigger).toHaveAttribute('popovertargetaction', 'show');
  await trigger.click();
  await expect(page.locator('#later')).toBeVisible();
});
