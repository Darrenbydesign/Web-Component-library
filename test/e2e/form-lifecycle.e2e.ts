import { expect, test } from '@playwright/test';
import { mountComponent } from './mount-component';

test('leaving a disabled fieldset restores keyboard access and submitted values', async ({ page }) => {
  await mountComponent(page, `
    <form>
      <button type="button" id="before">Before</button>
      <div id="fields">
        <lw-form-control name="city" value="London"></lw-form-control>
        <lw-select name="country"><option value="uk">United Kingdom</option></lw-select>
        <lw-textarea name="note" value="Open"></lw-textarea>
        <lw-slider name="volume" value="50"></lw-slider>
        <lw-radio name="plan" value="basic" checked>Basic</lw-radio>
        <lw-checkbox name="terms" checked>Agree</lw-checkbox>
        <lw-switch name="alerts" checked>Alerts</lw-switch>
        <lw-form-control name="locked" disabled value="Private"></lw-form-control>
      </div>
      <fieldset disabled></fieldset>
      <button type="submit">Save</button>
    </form>
  `, 'lw-form-control[name="city"]');

  const form = page.locator('form');
  const city = page.locator('[name="city"] input');
  const submit = () => form.evaluate(element => {
    const form = element as HTMLFormElement;
    let entries: [string, FormDataEntryValue][] = [];
    form.addEventListener('submit', event => {
      event.preventDefault();
      entries = [...new FormData(form)];
    }, { once: true });
    form.requestSubmit();
    return entries;
  });
  const expected = [
    ['city', 'London'], ['country', 'uk'], ['note', 'Open'], ['volume', '50'],
    ['plan', 'basic'], ['terms', 'on'], ['alerts', 'on']
  ];
  expect(await submit()).toEqual(expected);

  await form.evaluate(form => form.querySelector('fieldset')!.append(form.querySelector('#fields')!));
  await expect(city).toBeDisabled();
  expect(await submit()).toEqual([]);
  await form.evaluate(form => form.querySelector('fieldset')!.before(form.querySelector('#fields')!));
  await page.locator('#before').focus();
  await page.keyboard.press('Tab');
  await expect(city).toBeFocused();
  await expect(page.locator('[name="locked"] input')).toBeDisabled();
  expect(await submit()).toEqual(expected);
});

test('a reinserted select displays, submits and resets to the replacement options', async ({ page }) => {
  await mountComponent(page, `
    <form>
      <lw-select name="plan" aria-label="Plan" required><option value="legacy">Legacy</option></lw-select>
      <button type="reset">Reset</button>
    </form>
  `, 'lw-select');

  const select = page.getByRole('combobox', { name: 'Plan' });
  const submitted = () => page.evaluate(() => new FormData(document.forms[0]).get('plan'));
  await expect(select).toHaveValue('legacy');
  await page.locator('lw-select').evaluate(host => {
    const parent = host.parentElement!;
    host.remove();
    host.replaceChildren(new Option('Basic', 'basic'), new Option('Pro', 'pro', true, true));
    parent.prepend(host);
  });
  await expect(select).toHaveValue('pro');
  expect(await submitted()).toBe('pro');
  await select.selectOption('basic');
  expect(await submitted()).toBe('basic');
  await page.getByRole('button', { name: 'Reset' }).click();
  await expect(select).toHaveValue('pro');
  expect(await submitted()).toBe('pro');
});

test('radio keyboard navigation skips disabled choices and respects form owners', async ({ page }) => {
  await mountComponent(page, `
    <form id="primary">
      <button type="button">Before</button>
      <lw-radio name="plan" value="basic" checked>Basic</lw-radio>
      <lw-radio name="plan" value="legacy" disabled>Legacy</lw-radio>
      <lw-radio name="plan" value="pro">Pro</lw-radio>
      <button type="button">After</button>
    </form>
    <form><lw-radio name="plan" value="other" checked>Other</lw-radio></form>
  `, '#primary');

  const basic = page.getByRole('radio', { name: 'Basic' });
  const pro = page.getByRole('radio', { name: 'Pro' });
  const after = page.getByRole('button', { name: 'After' });
  await page.getByRole('button', { name: 'Before' }).focus();
  await page.keyboard.press('Tab');
  await expect(basic).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(after).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('ArrowRight');
  await expect(pro).toBeFocused();
  await expect(pro).toBeChecked();
  await expect(basic).not.toBeChecked();
  await expect(page.getByRole('radio', { name: 'Other' })).toBeChecked();
  expect(await page.evaluate(() => Array.from(document.forms, form => new FormData(form).getAll('plan'))))
    .toEqual([['pro'], ['other']]);
});

test('a returning checked radio leaves exactly one selected and submitted value', async ({ page }) => {
  await mountComponent(page, `
    <form>
      <lw-radio name="mode" value="list" checked>List</lw-radio>
      <lw-radio name="mode" value="grid">Grid</lw-radio>
    </form>
    <template></template>
  `, 'form');

  const list = page.locator('lw-radio[value="list"]');
  await list.evaluate(host => document.querySelector('template')!.content.append(host));
  await page.getByRole('radio', { name: 'Grid' }).check();
  await page.locator('form').evaluate(form => form.append(document.querySelector('template')!.content));
  const checked = page.getByRole('radio', { checked: true });
  await expect(checked).toHaveCount(1);
  const value = await checked.inputValue();
  expect(await page.evaluate(() => new FormData(document.forms[0]).getAll('mode'))).toEqual([value]);
});

test('moving a label retargets activation and clears the previous control name', async ({ page }) => {
  await mountComponent(page, `
    <lw-form-group for="first"><lw-label>City</lw-label><lw-form-control id="first"></lw-form-control></lw-form-group>
    <lw-form-group for="second"><lw-form-control id="second"></lw-form-control></lw-form-group>
  `, '#first');

  const first = page.locator('#first input');
  const second = page.locator('#second input');
  await expect(first).toHaveAccessibleName('City');
  await page.locator('lw-label').evaluate(label => document.querySelector('[for="second"]')!.prepend(label));
  await page.locator('lw-label').click();
  await expect(second).toBeFocused();
  await expect(first).toHaveAccessibleName('');
  await expect(second).toHaveAccessibleName('City');
  await page.locator('lw-form-group[for="second"]').evaluate(group => {
    const parent = group.parentElement!;
    group.remove();
    group.querySelector('lw-label')!.textContent = 'Destination';
    parent.append(group);
  });
  await expect(second).toHaveAccessibleName('Destination');
});

test('departing fields release group descriptions and preserve authored references', async ({ page }) => {
  await mountComponent(page, `
    <span id="help">Existing help</span><span id="title">Existing name</span>
    <lw-form-group for="note">
      <lw-label>Note</lw-label>
      <lw-textarea id="note" aria-describedby="help"></lw-textarea>
      <lw-message>Optional</lw-message>
    </lw-form-group>
    <lw-form-group for="native">
      <lw-label>Extra label</lw-label>
      <input id="native" aria-labelledby="title" aria-describedby="help">
      <lw-message>Extra help</lw-message>
    </lw-form-group>
    <section></section>
  `, '#note');

  const note = page.locator('#note textarea');
  const native = page.locator('#native');
  await expect(note).toHaveAccessibleName('Note');
  await expect(note).toHaveAccessibleDescription('Optional');
  await expect(native).toHaveAccessibleDescription('Existing help Extra help');
  await page.locator('section').evaluate(section => {
    section.append(document.getElementById('note')!, document.getElementById('native')!);
  });
  await expect(note).toHaveAccessibleName('');
  await expect(note).toHaveAccessibleDescription('');
  await expect(page.locator('#note')).toHaveAttribute('aria-describedby', 'help');
  await expect(native).toHaveAccessibleName('Existing name');
  await expect(native).toHaveAccessibleDescription('Existing help');
});

test('a reinserted autocomplete field follows both detached and subsequent suggestion edits', async ({ page }) => {
  await mountComponent(page, `
    <lw-form-control list="cities"></lw-form-control>
    <datalist id="cities"><option value="London"></option></datalist>
  `, 'lw-form-control');

  const field = page.locator('lw-form-control');
  const suggestions = () => field.locator('input').evaluate(input =>
    Array.from((input as HTMLInputElement).list!.options, option => option.value)
  );
  expect(await suggestions()).toEqual(['London']);
  await field.evaluate(host => {
    const parent = host.parentElement!;
    host.remove();
    document.querySelector('#cities')!.replaceChildren(new Option('Paris', 'Paris'));
    parent.append(host);
  });
  await expect.poll(suggestions).toEqual(['Paris']);
  await page.locator('#cities').evaluate(list => list.append(new Option('Rome', 'Rome')));
  await expect.poll(suggestions).toEqual(['Paris', 'Rome']);
});
