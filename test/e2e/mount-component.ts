import type { Page } from '@playwright/test';

export async function mountComponent(page: Page, markup: string, selector: string) {
  await page.goto('/test/e2e/fixtures.html');

  const fixture = page.locator('[data-component-fixture]');
  await fixture.evaluate((element, componentMarkup) => {
    element.innerHTML = componentMarkup;
  }, markup);

  await page.locator(selector).evaluate(async (element) => {
    if (element.localName.includes('-')) {
      await customElements.whenDefined(element.localName);
    }

    const component = element as HTMLElement & { updateComplete?: Promise<unknown> };
    await component.updateComplete;
  });
}
