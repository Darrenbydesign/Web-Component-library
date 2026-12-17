import type { Page } from '@playwright/test';

// Some keyboard settings skip ordinary links. Measure the native sequence
// before interacting with the fixture so the comparison is independent of it.
export async function tabsToNativeLinks(page: Page) {
  const probe = await page.evaluateHandle(() => {
    const container = document.createElement('div');
    container.innerHTML = '<button>Before</button><a href="#probe">Native link</a><button>After</button>';
    document.body.prepend(container);
    container.querySelector('button')!.focus();
    return container;
  });

  await page.keyboard.press('Tab');
  return probe.evaluate(container => {
    const target = document.activeElement;
    container.remove();
    if (target === container.querySelector('a')) return true;
    if (target === container.lastElementChild) return false;
    throw new Error('Tab did not reach either native control');
  });
}
