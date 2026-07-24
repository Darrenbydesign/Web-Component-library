import './index';
import './styles/demo.css';

const demoShell = document.querySelector<HTMLElement>('.demo-shell');
const themeToggle = document.querySelector<HTMLButtonElement>('[data-theme-toggle]');
const densityToggle = document.querySelector<HTMLButtonElement>('[data-density-toggle]');
const form = document.querySelector<HTMLFormElement>('[data-demo-form]');
const output = document.querySelector<HTMLOutputElement>('[data-form-output]');

themeToggle?.addEventListener('click', () => {
  const nextTheme = demoShell?.dataset.theme === 'dark' ? 'light' : 'dark';
  demoShell?.setAttribute('data-theme', nextTheme);
  themeToggle.textContent = nextTheme === 'dark' ? 'Use light mode' : 'Use dark mode';

  for (const component of document.querySelectorAll<HTMLElement>(
    'lw-button,lw-icon,lw-link,lw-card,lw-card-footer,lw-card-group,lw-card-header,lw-card-media,lw-list,lw-list-item,lw-list-media,lw-list-header,lw-list-footer,lw-side-nav,lw-side-nav-category,lw-side-nav-item,lw-side-nav-list,lw-site-nav,lw-site-nav-item,lw-site-nav-menu,lw-site-nav-column,lw-menu,lw-menu-item,lw-tab,lw-tab-item,lw-tab-panel,lw-form-control,lw-form-group,lw-radio,lw-checkbox,lw-switch,lw-slider,lw-tag,lw-tooltip,lw-alert,lw-progress'
  )) {
    component.setAttribute('color-scheme', nextTheme);
  }
});

densityToggle?.addEventListener('click', () => {
  const compact = demoShell?.dataset.density !== 'compact';
  demoShell?.setAttribute('data-density', compact ? 'compact' : 'comfortable');
  densityToggle.textContent = compact ? 'Use comfortable density' : 'Use compact density';
});

form?.addEventListener('submit', (event) => {
  event.preventDefault();
  const values = Object.fromEntries(new FormData(form).entries());

  if (output) {
    output.value = JSON.stringify(values, null, 2);
  }
});
