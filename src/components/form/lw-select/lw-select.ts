import { LitElement, html, type PropertyValues } from 'lit';
import { customElement, property, query, state } from 'lit/decorators.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';

import { makeStyles, sharedStyles, tokenStyles } from '../../../styles/style-utils';
import { FormAssociatedController, redispatchNativeEvent } from '../utils/form-utils';
import type { LwFormFieldContext } from '../lw-form-group/lw-form-group';
import cssText from './lw-select.css?raw';

type OptionSource = HTMLOptionElement | HTMLOptGroupElement;
const supportsCustomizableSelect = globalThis.CSS?.supports?.('appearance', 'base-select') ?? false;

@customElement('lw-select')
export class LwSelect extends LitElement {
  static formAssociated = true;
  static shadowRootOptions = { ...LitElement.shadowRootOptions, delegatesFocus: true };
  static styles = [tokenStyles, sharedStyles, makeStyles(cssText)];
  private static nextId = 0;

  private readonly controlId = `lw-select-${++LwSelect.nextId}`;
  private readonly formController: FormAssociatedController;
  private readonly optionObserver = new MutationObserver(() => this.optionsRevision++);
  private showInvalid = false;
  private initialized = false;
  private internalValue = '';
  @state() private fieldLabel = '';
  @state() private fieldMessage = '';

  @property({ reflect: true }) name = '';
  @property({ type: Boolean, reflect: true }) disabled = false;
  @property({ type: Boolean, reflect: true }) required = false;
  @property({ type: Boolean, reflect: true }) multiple = false;
  @property({ type: Number, reflect: true }) size = 0;
  @property({ reflect: true }) autocomplete = '';
  @property({ type: Boolean, reflect: true }) invalid = false;
  @property({ type: Boolean, reflect: true }) customizable = false;
  @property({ attribute: 'aria-label' }) accessibleLabel = '';
  @property({ attribute: 'aria-description' }) accessibleDescription = '';
  @state() private optionsRevision = 0;

  @query('select') private selectElement?: HTMLSelectElement;
  @property()
  get value() {
    return this.internalValue;
  }

  set value(value: string) {
    const normalizedValue = String(value ?? '');
    const oldValue = this.internalValue;
    if (oldValue === normalizedValue) return;

    this.internalValue = normalizedValue;
    this.requestUpdate('value', oldValue);

    if (this.initialized) {
      this.applyValue(normalizedValue);
      this.syncFromControl();
    }
  }

  get form() {
    return this.formController.internals.form;
  }

  get validity() {
    return this.formController.internals.validity;
  }

  get validationMessage() {
    return this.formController.internals.validationMessage;
  }

  get willValidate() {
    return this.formController.internals.willValidate;
  }

  get options() {
    return this.sourceOptions;
  }

  get selectedOptions() {
    return this.sourceOptions.filter((option) => option.selected);
  }

  get labels() {
    return this.formController.internals.labels;
  }

  constructor() {
    super();
    this.formController = new FormAssociatedController(this);
  }

  connectedCallback() {
    super.connectedCallback();
    if (this.initialized) this.optionsRevision++;
    this.addEventListener('invalid', this.handleInvalid);
    this.optionObserver.observe(this, {
      attributes: true,
      attributeFilter: ['data-picker-only', 'disabled', 'label', 'selected', 'value'],
      characterData: true,
      childList: true,
      subtree: true
    });
  }

  disconnectedCallback() {
    this.removeEventListener('invalid', this.handleInvalid);
    this.optionObserver.disconnect();
    super.disconnectedCallback();
  }

  firstUpdated() {
    this.initialized = true;
    if (this.hasAttribute('value')) this.applyValue(this.value);
    this.syncFromControl();
  }

  updated(changedProperties: PropertyValues) {
    if (!this.initialized) return;

    if (changedProperties.has('optionsRevision')) this.syncFromControl();
    this.syncValidity();
    this.syncFormValue();
  }

  formResetCallback() {
    const control = this.selectElement;
    if (!control) return;

    const options = this.sourceOptions;
    for (const [index, option] of options.entries()) {
      control.options[index].selected = option.defaultSelected;
    }

    if (!this.multiple && !options.some((option) => option.defaultSelected) && control.options.length) {
      control.selectedIndex = 0;
    }

    this.showInvalid = false;
    this.syncFromControl();
  }

  formDisabledCallback(disabled: boolean) {
    this.formController.setDisabled(disabled);
  }

  formStateRestoreCallback(state: File | FormData | string | null) {
    if (typeof state !== 'string') return;

    try {
      const restoredValues = JSON.parse(state) as string[];
      this.applyValues(restoredValues);
      this.syncFromControl();
    } catch {
      this.value = state;
    }
  }

  focus(options?: FocusOptions) {
    this.selectElement?.focus(options);
  }

  setFormFieldContext({ label, message }: LwFormFieldContext) {
    this.fieldLabel = label?.textContent?.trim() ?? '';
    this.fieldMessage = message?.textContent?.trim() ?? '';
  }

  checkValidity() {
    return this.formController.internals.checkValidity?.() ?? this.selectElement?.checkValidity() ?? true;
  }

  reportValidity() {
    const isValid = this.formController.internals.reportValidity?.()
      ?? this.selectElement?.reportValidity()
      ?? true;
    if (!isValid) this.focus();
    return isValid;
  }

  private get optionSources(): OptionSource[] {
    return Array.from(this.children).filter(
      (element): element is OptionSource =>
        element instanceof HTMLOptionElement || element instanceof HTMLOptGroupElement
    );
  }

  private get sourceOptions(): HTMLOptionElement[] {
    return this.optionSources.flatMap((source) =>
      source instanceof HTMLOptionElement
        ? [source]
        : Array.from(source.children).filter(
            (element): element is HTMLOptionElement => element instanceof HTMLOptionElement
          )
    );
  }

  private get isCustomizableDropdown() {
    return supportsCustomizableSelect && this.customizable && !this.multiple && this.size <= 1;
  }

  private handleInvalid = (event: Event) => {
    if (event.target !== this) return;
    this.showInvalid = true;
    this.toggleAttribute('data-invalid', true);
    this.focus();
  };

  private handleInput = () => {
    this.syncFromControl();
    redispatchNativeEvent(this, 'input');
  };

  private handleChange = () => {
    this.showInvalid = true;
    this.syncFromControl();
    redispatchNativeEvent(this, 'change');
  };

  private applyValue(value: string) {
    if (!this.selectElement) return;
    this.selectElement.value = value;
  }

  private applyValues(values: string[]) {
    const selectedValues = new Set(values);
    for (const option of Array.from(this.selectElement?.options ?? [])) {
      option.selected = selectedValues.has(option.value);
    }
  }

  private syncFromControl() {
    const control = this.selectElement;
    if (!control) return;

    const options = this.sourceOptions;
    for (const [index, option] of options.entries()) {
      option.selected = control.options[index]?.selected ?? false;
    }

    this.internalValue = control.value;
    this.syncValidity();
    this.syncFormValue();
  }

  private syncFormValue() {
    const control = this.selectElement;
    if (!control || (this.disabled || this.formController.disabled) || !this.name) {
      this.formController.setValue(null);
      return;
    }

    const selectedValues = Array.from(control.selectedOptions, (option) => option.value);
    const state = JSON.stringify(selectedValues);

    if (!this.multiple) {
      this.formController.setValue(control.value, state);
      return;
    }

    const formValue = new FormData();
    for (const value of selectedValues) formValue.append(this.name, value);
    this.formController.setValue(formValue, state);
  }

  private syncValidity() {
    const control = this.selectElement;
    if (!control) return;

    let isValid: boolean;
    if (this.invalid) {
      const message = this.fieldMessage || this.accessibleDescription || 'Select a valid option.';
      this.formController.internals.setValidity({ customError: true }, message, control);
      isValid = false;
    } else {
      isValid = this.formController.setValidity(control);
    }

    control.toggleAttribute('aria-invalid', !isValid);
    this.toggleAttribute('data-invalid', !isValid && (this.invalid || this.showInvalid));
  }

  private mergeParts(requiredPart: string, consumerParts: string | null) {
    return [...new Set([requiredPart, ...(consumerParts ?? '').split(/\s+/).filter(Boolean)])].join(' ');
  }

  private optionText(option: HTMLOptionElement) {
    if (!option.querySelector('[data-picker-only]')) return option.text;

    // Keep the consumer's rich content intact when mirroring a text-only native option.
    const copy = option.cloneNode(true) as HTMLOptionElement;
    copy.querySelectorAll('[data-picker-only]').forEach((part) => part.remove());
    return copy.text;
  }

  private renderOption(option: HTMLOptionElement) {
    return html`
      <option
        value=${option.value}
        label=${ifDefined(option.hasAttribute('label') ? option.label : undefined)}
        aria-label=${ifDefined(option.getAttribute('aria-label') ?? undefined)}
        class=${ifDefined(option.getAttribute('class') ?? undefined)}
        style=${ifDefined(option.getAttribute('style') ?? undefined)}
        part=${this.mergeParts('option', option.getAttribute('part'))}
        ?disabled=${option.disabled}
        .selected=${option.selected}
      >${this.isCustomizableDropdown ? unsafeHTML(option.innerHTML) : this.optionText(option)}</option>
    `;
  }

  private renderOptionSource(source: OptionSource) {
    if (source instanceof HTMLOptionElement) return this.renderOption(source);

    const legend = this.isCustomizableDropdown && Array.from(source.children).find((element) => element.localName === 'legend');

    return html`
      <optgroup
        label=${source.label}
        class=${ifDefined(source.getAttribute('class') ?? undefined)}
        style=${ifDefined(source.getAttribute('style') ?? undefined)}
        part=${this.mergeParts('optgroup', source.getAttribute('part'))}
        ?disabled=${source.disabled}
      >
        ${legend
          ? html`<legend part="optgroup-label">${unsafeHTML(legend.innerHTML)}</legend>`
          : null}
        ${Array.from(source.children)
          .filter((element): element is HTMLOptionElement => element instanceof HTMLOptionElement)
          .map((option) => this.renderOption(option))}
      </optgroup>
    `;
  }

  render() {
    void this.optionsRevision;

    return html`
      <select
        id=${this.controlId}
        class=${this.isCustomizableDropdown ? 'customizable' : ''}
        part="control"
        autocomplete=${ifDefined(this.autocomplete || undefined)}
        aria-label=${ifDefined(this.fieldLabel || this.accessibleLabel || undefined)}
        aria-description=${ifDefined(this.fieldMessage || this.accessibleDescription || undefined)}
        ?disabled=${this.disabled || this.formController.disabled}
        ?required=${this.required}
        ?multiple=${this.multiple}
        size=${ifDefined(this.size > 0 ? this.size : undefined)}
        @input=${this.handleInput}
        @change=${this.handleChange}
      >
        ${this.isCustomizableDropdown
          ? html`
              <button type="button" part="select-button" tabindex="-1">
                <selectedcontent part="selected-content"></selectedcontent>
              </button>
            `
          : null}
        ${this.optionSources.map((source) => this.renderOptionSource(source))}
      </select>
      <slot class="option-source"></slot>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'lw-select': LwSelect;
  }
}
