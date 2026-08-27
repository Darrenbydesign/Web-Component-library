import './index';
import './styles/demo.css';

import type {
  LwTable,
  LwTableFilterRequestDetail,
  LwTableSelectionChangeDetail,
  LwTableSortRequestDetail
} from './components/data/lw-table/lw-table';
import type { LwTag } from './components/tag/lw-tag/lw-tag';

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

const tableCellText = (cell?: HTMLTableCellElement) => (
  cell?.dataset.sortValue ?? cell?.textContent ?? ''
).trim();

const compareTableCells = (
  first: HTMLTableCellElement | undefined,
  second: HTMLTableCellElement | undefined,
  dataType: string
) => {
  const firstValue = tableCellText(first);
  const secondValue = tableCellText(second);

  if (dataType === 'number' || dataType === 'currency') {
    const numericValue = (value: string) => Number(value.replace(/[^\d+\-.]/g, ''));
    return numericValue(firstValue) - numericValue(secondValue);
  }

  if (dataType === 'date') return Date.parse(firstValue) - Date.parse(secondValue);
  return new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' }).compare(firstValue, secondValue);
};

const tableFilterState = new WeakMap<LwTable, Map<string, string>>();

const tableRowLabel = (row: HTMLTableRowElement) => {
  const source = row.querySelector<HTMLTableCellElement>('th[scope="row"]');
  if (!source) return 'row';

  const label = source.cloneNode(true) as HTMLTableCellElement;
  label.querySelectorAll('[data-lw-table-label]').forEach((element) => element.remove());
  return label.textContent?.trim() || 'row';
};

document.querySelectorAll<LwTable>('lw-table').forEach((table) => {
  table.addEventListener('lw-table-filter-request', (event) => {
    const { control, key, query } = (event as CustomEvent<LwTableFilterRequestDetail>).detail;
    const rows = [...(table.tableElement?.tBodies ?? [])]
      .flatMap((body) => [...body.rows]);
    const filters = tableFilterState.get(table) ?? new Map<string, string>();
    filters.set(key, query.trim().toLocaleLowerCase());
    tableFilterState.set(table, filters);

    if (control.matches('lw-tag[toggle]')) {
      control.closest('[data-lw-table-filter-group]')
        ?.querySelectorAll<LwTag>(`lw-tag[data-filter-key="${key}"]`)
        .forEach((tag) => { tag.pressed = tag === control; });
    }

    for (const row of rows) {
      row.hidden = [...filters].some(([filterKey, filterValue]) => {
        if (!filterValue) return false;
        const source = filterKey === 'query'
          ? row.textContent
          : row.dataset[filterKey];
        return !source?.toLocaleLowerCase().includes(filterValue);
      });
    }

    table.refresh();
    const visibleRows = rows.filter((row) => !row.hidden).length;
    const status = table.querySelector<HTMLOutputElement>('[data-lw-table-filter-status]');
    if (status) status.value = `${visibleRows} of ${rows.length} rows shown.`;
  });

  table.addEventListener('lw-table-sort-request', (event) => {
    const { column, direction, header } = (event as CustomEvent<LwTableSortRequestDetail>).detail;
    const multiplier = direction === 'ascending' ? 1 : -1;
    const dataType = header.dataset.type ?? 'text';

    for (const body of table.tableElement?.tBodies ?? []) {
      const rows = [...body.rows];
      rows.sort((first, second) => (
        compareTableCells(first.cells[column], second.cells[column], dataType) * multiplier
      ));
      body.append(...rows);
    }

    table.refresh();
  });

  table.addEventListener('lw-table-selection-change', (event) => {
    const { selectedRows } = (event as CustomEvent<LwTableSelectionChangeDetail>).detail;
    table.querySelectorAll<HTMLElement>('[data-lw-table-bulk-action]')
      .forEach((action) => action.toggleAttribute('disabled', selectedRows.length === 0));
  });

  table.querySelectorAll<HTMLElement>('[data-lw-table-bulk-action]').forEach((action) => {
    action.addEventListener('click', () => {
      const selectedRows = [...table.querySelectorAll<HTMLInputElement>('[data-lw-table-select-row]:checked')]
        .map((control) => control.closest('tr'))
        .filter((row): row is HTMLTableRowElement => row instanceof HTMLTableRowElement);
      if (!selectedRows.length) return;

      const actionName = action.dataset.lwTableBulkAction ?? 'action';
      const target = selectedRows.length === 1
        ? tableRowLabel(selectedRows[0])
        : `${selectedRows.length} components`;
      const status = table.querySelector<HTMLOutputElement>('[data-lw-table-action-status]');
      if (status) status.value = `${actionName[0].toLocaleUpperCase()}${actionName.slice(1)} requested for ${target}.`;
    });
  });

  table.querySelectorAll<HTMLElement>('[data-lw-table-row-action]').forEach((action) => {
    action.addEventListener('click', () => {
      const row = action.closest('tr');
      if (!(row instanceof HTMLTableRowElement)) return;

      const actionName = action.dataset.lwTableRowAction ?? 'action';
      const status = table.querySelector<HTMLOutputElement>('[data-lw-table-action-status]');
      if (status) status.value = `${actionName[0].toLocaleUpperCase()}${actionName.slice(1)} requested for ${tableRowLabel(row)}.`;
    });
  });
});
