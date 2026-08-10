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
    const values = Object.fromEntries(new FormData(form).entries());

    if (output) {
      output.value = JSON.stringify(values, null, 2);
    }
  });
});
