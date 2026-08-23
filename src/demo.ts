import './index';
import './styles/demo.css';

const demoShell = document.querySelector<HTMLElement>('.demo-shell');
const themeToggle = document.querySelector<HTMLButtonElement>('[data-theme-toggle]');
const densityToggle = document.querySelector<HTMLButtonElement>('[data-density-toggle]');
const themePlayground = document.querySelector<HTMLElement>('[data-custom-theme]');
const holoThemeToggle = document.querySelector<HTMLButtonElement>('[data-holo-theme-toggle]');
const customThemeLabel = document.querySelector<HTMLElement>('[data-custom-theme-label]');

themeToggle?.addEventListener('click', () => {
  const nextTheme = demoShell?.dataset.theme === 'dark' ? 'light' : 'dark';
  demoShell?.setAttribute('data-theme', nextTheme);
  themeToggle.textContent = nextTheme === 'dark' ? 'Use light mode' : 'Use dark mode';
});

densityToggle?.addEventListener('click', () => {
  const compact = demoShell?.dataset.density !== 'compact';
  demoShell?.setAttribute('data-density', compact ? 'compact' : 'comfortable');
  densityToggle.textContent = compact ? 'Use comfortable density' : 'Use compact density';
});

holoThemeToggle?.addEventListener('click', () => {
  const useHoloTheme = themePlayground?.dataset.customTheme !== 'holo';
  themePlayground?.setAttribute('data-custom-theme', useHoloTheme ? 'holo' : 'default');
  holoThemeToggle.setAttribute('aria-pressed', String(useHoloTheme));
  holoThemeToggle.textContent = useHoloTheme
    ? 'Use default styling'
    : 'Use Holo graphic theme';

  if (customThemeLabel) {
    customThemeLabel.textContent = useHoloTheme ? 'Holo graphic theme' : 'Default styling';
  }
});

document.querySelectorAll<HTMLFormElement>('[data-demo-form]').forEach((form) => {
  const output = form.querySelector<HTMLOutputElement>('[data-form-output]');

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const values: Record<string, FormDataEntryValue | FormDataEntryValue[]> = {};

    for (const [name, value] of new FormData(form)) {
      const existingValue = values[name];
      if (existingValue === undefined) values[name] = value;
      else if (Array.isArray(existingValue)) existingValue.push(value);
      else values[name] = [existingValue, value];
    }

    if (output) {
      output.value = JSON.stringify(values, null, 2);
    }
  });
});

document.querySelectorAll<HTMLElement>('[data-toast-trigger]').forEach((trigger) => {
  trigger.addEventListener('click', () => {
    const targetId = trigger.dataset.toastTrigger;
    const toast = targetId
      ? document.getElementById(targetId) as (HTMLElement & { show?: () => void }) | null
      : null;

    toast?.show?.();
  });
});

document.querySelectorAll<HTMLElement>('[data-dialog-trigger]').forEach((trigger) => {
  trigger.addEventListener('click', () => {
    const targetId = trigger.dataset.dialogTrigger;
    const dialog = targetId
      ? document.getElementById(targetId) as (HTMLElement & { showModal?: (invoker?: HTMLElement) => void }) | null
      : null;

    dialog?.showModal?.(trigger);
  });
});
