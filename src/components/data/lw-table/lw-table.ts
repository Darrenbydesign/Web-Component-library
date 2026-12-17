import { ManagedAttributes } from '../../../managed-attributes';
import { ReactiveElement } from 'lit';
import { customElement, property } from 'lit/decorators.js';

import cssText from './lw-table.css?raw';

export type LwTableVariant = 'default' | 'minimal' | 'data';
export type LwTableDensity = 'compact' | 'comfortable' | 'spacious';
export type LwTableSortDirection = 'ascending' | 'descending';
export type LwTableSelection = 'none' | 'multiple';

export interface LwTableSortRequestDetail {
  column: number;
  key: string;
  direction: LwTableSortDirection;
  header: HTMLTableCellElement;
}

export interface LwTableFilterRequestDetail {
  key: string;
  query: string;
  control: Element;
}

export interface LwTableSelectionChangeDetail {
  source: 'all' | 'row';
  selectedRows: HTMLTableRowElement[];
  selectedValues: string[];
}

type SelectionControl = Element & {
  checked: boolean;
  disabled?: boolean;
  indeterminate?: boolean;
  value?: string;
};

const sortControlSelector = '[data-lw-table-sort]';
const tableSortControlSelector = '[data-lw-table-sort-control]';
const filterControlSelector = '[data-lw-table-filter]';
const selectAllSelector = '[data-lw-table-select-all]';
const selectRowSelector = '[data-lw-table-select-row]';
const selectionStatusSelector = '[data-lw-table-selection-status]';
const styleMarker = 'data-lw-table-styles';

const normalizedText = (value: string) => value.trim().replace(/\s+/g, ' ');

const ensureStyles = (root: Document | ShadowRoot) => {
  if (root.querySelector(`style[${styleMarker}]`)) return;

  const style = document.createElement('style');
  style.setAttribute(styleMarker, '');
  style.textContent = cssText;

  if (root instanceof Document) root.head.append(style);
  else root.prepend(style);
};

@customElement('lw-table')
export class LwTable extends ReactiveElement {
  @property({ reflect: true }) variant: LwTableVariant = 'default';
  @property({ reflect: true }) density: LwTableDensity = 'comfortable';
  @property({ type: Boolean, reflect: true }) striped = false;
  @property({ type: Boolean, reflect: true }) responsive = false;
  @property({ type: Boolean, reflect: true }) sortable = false;
  @property({ type: Boolean, reflect: true }) filterable = false;
  @property({ reflect: true }) selection: LwTableSelection = 'none';
  @property({ reflect: true }) filter = '';

  private static readonly owners = new WeakMap<Element, LwTable>();
  private readonly ownedElements = new Set<Element>();
  private readonly rowAttributes = new ManagedAttributes();
  private mutationObserver?: MutationObserver;
  private syncQueued = false;
  private readonly managedLabels = new WeakMap<HTMLTableCellElement, string>();
  private readonly managedTypes = new WeakMap<HTMLTableCellElement, string>();
  private readonly responsiveLabels = new WeakMap<HTMLTableCellElement, HTMLElement>();
  private readonly managedRoles = new Map<Element, string>();

  protected createRenderRoot(): HTMLElement {
    return this;
  }

  connectedCallback() {
    super.connectedCallback();

    const root = this.getRootNode();
    if (root instanceof Document || root instanceof ShadowRoot) ensureStyles(root);

    this.addEventListener('click', this.handleClick);
    this.addEventListener('input', this.handleInput);
    this.addEventListener('change', this.handleChange);

    this.mutationObserver = new MutationObserver(() => this.queueTableSync());
    this.mutationObserver.observe(this, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      attributeFilter: ['data-label', 'data-type', 'hidden']
    });

    this.queueTableSync();
  }

  disconnectedCallback() {
    this.removeEventListener('click', this.handleClick);
    this.removeEventListener('input', this.handleInput);
    this.removeEventListener('change', this.handleChange);
    this.mutationObserver?.disconnect();
    for (const element of this.ownedElements) this.releaseElement(element);
    super.disconnectedCallback();
  }

  protected updated() {
    this.syncTable();
  }

  get tableElement(): HTMLTableElement | null {
    return this.querySelector(':scope > table');
  }

  refresh() {
    this.syncTable();
  }

  requestFilter(
    query: string,
    control = this.querySelector(filterControlSelector),
    key = control?.getAttribute('data-filter-key') ?? 'query'
  ) {
    if (!this.filterable || !control) return false;

    this.filter = String(query ?? '');
    return this.dispatchEvent(new CustomEvent<LwTableFilterRequestDetail>('lw-table-filter-request', {
      bubbles: true,
      cancelable: true,
      composed: true,
      detail: { key, query: this.filter, control }
    }));
  }

  requestSort(column: number, direction?: LwTableSortDirection) {
    const header = this.columnHeaders[column];
    if (!this.sortable || !header) return false;

    const nextDirection = direction ?? (
      header.getAttribute('aria-sort') === 'ascending' ? 'descending' : 'ascending'
    );
    if (nextDirection !== 'ascending' && nextDirection !== 'descending') return false;

    const accepted = this.dispatchEvent(new CustomEvent<LwTableSortRequestDetail>('lw-table-sort-request', {
      bubbles: true,
      cancelable: true,
      composed: true,
      detail: {
        column,
        key: header.dataset.sortKey
          ?? header.querySelector(sortControlSelector)?.getAttribute('data-sort-key')
          ?? String(column),
        direction: nextDirection,
        header
      }
    }));
    if (!accepted) return false;

    for (const candidate of this.columnHeaders) {
      if (candidate !== header) candidate.removeAttribute('aria-sort');
    }
    header.setAttribute('aria-sort', nextDirection);
    this.syncTableSortControl(column, nextDirection);
    return true;
  }

  private get columnHeaders(): HTMLTableCellElement[] {
    const table = this.tableElement;
    if (!table) return [];

    const headerRow = table.tHead?.rows.item(table.tHead.rows.length - 1) ?? null;
    return headerRow ? [...headerRow.cells] : [];
  }

  private get bodyRows(): HTMLTableRowElement[] {
    const table = this.tableElement;
    return table ? [...table.tBodies].flatMap((body) => [...body.rows]) : [];
  }

  private handleClick = (event: Event) => {
    const path = event.composedPath();
    const control = path.find((candidate) => (
      candidate instanceof Element && candidate.matches(sortControlSelector)
    ));
    if (control instanceof Element && this.contains(control)) {
      const header = control.closest('th');
      if (header instanceof HTMLTableCellElement && this.tableElement?.contains(header)) {
        this.requestSort(header.cellIndex);
        return;
      }
    }

    const filterControl = path.find((candidate) => (
      candidate instanceof Element
      && candidate.matches(`${filterControlSelector}[data-filter-value]`)
    ));
    if (!(filterControl instanceof Element) || !this.contains(filterControl)) return;

    this.requestFilter(filterControl.getAttribute('data-filter-value') ?? '', filterControl);
  };

  private handleInput = (event: Event) => {
    const control = event.composedPath().find((candidate) => (
      candidate instanceof Element && candidate.matches(filterControlSelector)
    ));
    if (!(control instanceof Element) || !this.contains(control)) return;

    const value = 'value' in control ? String(control.value ?? '') : '';
    this.requestFilter(value, control);
  };

  private handleChange = (event: Event) => {
    const tableSortControl = event.composedPath().find((candidate) => (
      candidate instanceof Element && candidate.matches(tableSortControlSelector)
    ));
    if (tableSortControl instanceof Element && this.contains(tableSortControl)) {
      const value = 'value' in tableSortControl ? String(tableSortControl.value ?? '') : '';
      const match = /^(\d+):(ascending|descending)$/.exec(value);
      if (match) this.requestSort(Number(match[1]), match[2] as LwTableSortDirection);
      return;
    }

    if (this.selection !== 'multiple') return;

    const control = event.composedPath().find((candidate) => (
      candidate instanceof Element
      && (candidate.matches(selectAllSelector) || candidate.matches(selectRowSelector))
    ));
    if (!this.isSelectionControl(control) || !this.contains(control)) return;

    const source = control.matches(selectAllSelector) ? 'all' : 'row';
    if (source === 'all') {
      for (const rowControl of this.rowSelectionControls) {
        if (!rowControl.disabled) rowControl.checked = control.checked;
      }
    }

    this.syncSelectionState();
    this.dispatchSelectionChange(source);
  };

  private queueTableSync() {
    if (this.syncQueued) return;
    this.syncQueued = true;

    queueMicrotask(() => {
      this.syncQueued = false;
      this.syncTable();
    });
  }

  private syncTable() {
    if (!this.isConnected) return;
    this.syncStructure();
    this.syncCellContext();
    this.syncStripes();
    this.syncSelectionState();
  }

  private releaseElement(element: Element) {
    const role = this.managedRoles.get(element);
    if (role && element.getAttribute('role') === role) element.removeAttribute('role');
    this.managedRoles.delete(element);
    if (element instanceof HTMLTableCellElement) this.releaseCellContext(element);
    if (element instanceof HTMLTableRowElement) this.rowAttributes.release(element);
    this.ownedElements.delete(element);
    LwTable.owners.delete(element);
  }

  private releaseCellContext(cell: HTMLTableCellElement) {
    this.releaseManagedAttribute(cell, 'data-label', this.managedLabels);
    this.releaseManagedAttribute(cell, 'data-type', this.managedTypes);
    this.responsiveLabels.get(cell)?.remove();
    this.responsiveLabels.delete(cell);
  }

  private syncStructure() {
    const table = this.tableElement;
    if (!table) {
      for (const element of this.ownedElements) this.releaseElement(element);
      return;
    }

    const roles = new Map<Element, string>([[table, 'table']]);
    const caption = table.querySelector(':scope > caption');
    if (caption) roles.set(caption, 'caption');

    table.querySelectorAll(':scope > thead, :scope > tbody, :scope > tfoot')
      .forEach((rowGroup) => roles.set(rowGroup, 'rowgroup'));

    for (const row of table.rows) {
      roles.set(row, 'row');

      for (const cell of row.cells) {
        const role = cell.localName === 'td'
          ? 'cell'
          : cell.getAttribute('scope')?.startsWith('row')
            ? 'rowheader'
            : 'columnheader';
        roles.set(cell, role);
      }
    }

    for (const element of this.ownedElements) {
      if (!roles.has(element)) this.releaseElement(element);
    }
    if (!this.responsive) this.releaseManagedRoles();
    for (const [element, role] of roles) {
      // The destination can refresh before the source observes the removal.
      const previous = LwTable.owners.get(element);
      if (previous !== this) {
        previous?.releaseElement(element);
        LwTable.owners.set(element, this);
        this.ownedElements.add(element);
      }
      if (this.responsive) this.syncManagedRole(element, role);
    }
  }

  private syncManagedRole(element: Element, role: string) {
    const previousRole = this.managedRoles.get(element);
    const currentRole = element.getAttribute('role');

    if (previousRole !== undefined && currentRole !== previousRole) {
      this.managedRoles.delete(element);
      return;
    }

    if (currentRole !== null && previousRole === undefined) return;
    if (currentRole !== role) element.setAttribute('role', role);
    this.managedRoles.set(element, role);
  }

  private releaseManagedRoles() {
    for (const [element, role] of this.managedRoles) {
      if (element.getAttribute('role') === role) element.removeAttribute('role');
    }
    this.managedRoles.clear();
  }

  private syncCellContext() {
    const table = this.tableElement;
    if (!table) return;
    for (const section of [table.tHead, table.tFoot]) {
      if (!section) continue;
      for (const row of section.rows) {
        this.rowAttributes.release(row);
        for (const cell of row.cells) this.releaseCellContext(cell);
      }
    }
    const headers = this.columnHeaders;

    for (const row of this.bodyRows) {
      for (const [index, cell] of [...row.cells].entries()) {
        const header = headers[index];
        if (!header) {
          this.releaseCellContext(cell);
          continue;
        }

        const label = normalizedText(
          header.dataset.label
          ?? header.querySelector(sortControlSelector)?.textContent
          ?? header.textContent
          ?? ''
        );
        if (label) this.syncManagedAttribute(cell, 'data-label', label, this.managedLabels);
        else this.releaseManagedAttribute(cell, 'data-label', this.managedLabels);
        this.syncResponsiveLabel(cell, cell.dataset.label ?? label);

        const dataType = header.dataset.type;
        if (dataType) this.syncManagedAttribute(cell, 'data-type', dataType, this.managedTypes);
        else this.releaseManagedAttribute(cell, 'data-type', this.managedTypes);
      }
    }
  }

  private syncResponsiveLabel(cell: HTMLTableCellElement, label: string) {
    const existingLabel = this.responsiveLabels.get(cell);

    if (!this.responsive) {
      existingLabel?.remove();
      this.responsiveLabels.delete(cell);
      return;
    }

    const responsiveLabel = existingLabel ?? document.createElement('span');
    responsiveLabel.setAttribute('aria-hidden', 'true');
    responsiveLabel.setAttribute('data-lw-table-label', '');
    if (responsiveLabel.textContent !== label) responsiveLabel.textContent = label;

    if (responsiveLabel.parentElement !== cell) {
      cell.prepend(responsiveLabel);
      this.responsiveLabels.set(cell, responsiveLabel);
    }
  }

  private syncManagedAttribute(
    cell: HTMLTableCellElement,
    attribute: string,
    value: string,
    managedValues: WeakMap<HTMLTableCellElement, string>
  ) {
    const previousValue = managedValues.get(cell);
    const currentValue = cell.getAttribute(attribute);

    if (previousValue !== undefined && currentValue !== previousValue) {
      managedValues.delete(cell);
      return;
    }

    if (currentValue !== null && previousValue === undefined) return;
    if (!value) return;

    if (currentValue !== value) cell.setAttribute(attribute, value);
    managedValues.set(cell, value);
  }

  private releaseManagedAttribute(
    cell: HTMLTableCellElement,
    attribute: string,
    managedValues: WeakMap<HTMLTableCellElement, string>
  ) {
    const previousValue = managedValues.get(cell);
    if (previousValue === undefined) return;

    if (cell.getAttribute(attribute) === previousValue) cell.removeAttribute(attribute);
    managedValues.delete(cell);
  }

  private syncStripes() {
    let index = 0;
    for (const row of this.bodyRows) {
      const stripe = this.striped && !row.hidden ? (index++ % 2 ? 'even' : 'odd') : null;
      this.rowAttributes.set(row, 'data-lw-table-stripe', stripe);
    }
  }

  private syncTableSortControl(column: number, direction: LwTableSortDirection) {
    const control = this.querySelector(tableSortControlSelector);
    const value = `${column}:${direction}`;

    if (control instanceof HTMLSelectElement && [...control.options].some((option) => option.value === value)) {
      control.value = value;
    }
  }

  private get rowSelectionControls(): SelectionControl[] {
    return this.bodyRows
      .map((row) => row.querySelector(selectRowSelector))
      .filter((control): control is SelectionControl => this.isSelectionControl(control));
  }

  private syncSelectionState() {
    const rows = this.bodyRows;

    if (this.selection !== 'multiple') {
      for (const row of rows) this.rowAttributes.set(row, 'data-lw-table-selected', null);
      return;
    }

    const controls = this.rowSelectionControls;
    const enabledControls = controls.filter((control) => !control.disabled);
    const selectedControls = controls.filter((control) => control.checked);
    const selectedEnabledControls = enabledControls.filter((control) => control.checked);

    for (const row of rows) {
      const control = row.querySelector(selectRowSelector);
      this.rowAttributes.set(row, 'data-lw-table-selected', this.isSelectionControl(control) && control.checked ? '' : null);
    }

    const selectAll = this.querySelector(selectAllSelector);
    if (this.isSelectionControl(selectAll)) {
      selectAll.checked = enabledControls.length > 0 && selectedEnabledControls.length === enabledControls.length;
      selectAll.indeterminate = selectedEnabledControls.length > 0
        && selectedEnabledControls.length < enabledControls.length;
    }

    const status = this.querySelector<HTMLElement>(selectionStatusSelector);
    const statusText = `${selectedControls.length} selected`;
    if (status && status.textContent !== statusText) status.textContent = statusText;
  }

  private dispatchSelectionChange(source: 'all' | 'row') {
    const selectedRows = this.bodyRows.filter((row) => {
      const control = row.querySelector(selectRowSelector);
      return this.isSelectionControl(control) && control.checked;
    });
    const selectedValues = selectedRows.map((row) => {
      const control = row.querySelector(selectRowSelector);
      return this.isSelectionControl(control) ? String(control.value ?? '') : '';
    });

    this.dispatchEvent(new CustomEvent<LwTableSelectionChangeDetail>('lw-table-selection-change', {
      bubbles: true,
      composed: true,
      detail: { source, selectedRows, selectedValues }
    }));
  }

  private isSelectionControl(control: unknown): control is SelectionControl {
    return control instanceof Element && 'checked' in control;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'lw-table': LwTable;
  }
}
