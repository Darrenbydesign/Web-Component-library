import { LitElement, html, type PropertyValues } from 'lit';
import { customElement, property, query, state } from 'lit/decorators.js';
import { ifDefined } from 'lit/directives/if-defined.js';

import { makeStyles, sharedStyles, tokenStyles } from '../../../styles/style-utils';
import type { LwFormFieldContext } from '../lw-form-group/lw-form-group';
import { FormAssociatedController, redispatchNativeEvent } from '../utils/form-utils';
import cssText from './lw-textarea.css?raw';

export type LwTextareaResize = 'none' | 'vertical' | 'horizontal' | 'both';
export type LwTextareaWrap = 'soft' | 'hard';

@customElement('lw-textarea')
export class LwTextarea extends LitElement {
  static formAssociated = true;
  static shadowRootOptions = { ...LitElement.shadowRootOptions, delegatesFocus: true };
  static styles = [tokenStyles, sharedStyles, makeStyles(cssText)];
  private static nextId = 0;

  private readonly controlId = `lw-textarea-${++LwTextarea.nextId}`;
  private readonly formController: FormAssociatedController;
  private initialValue = '';
  private customValidityMessage = '';
  private showInvalid = false;
  @state() private fieldLabel = '';
  @state() private fieldMessage = '';

  @property({ reflect: true }) name = '';
  @property({ reflect: true }) value = '';
  @property({ reflect: true }) placeholder = '';
  @property({ reflect: true }) autocomplete = '';
  @property({ type: Number, reflect: true }) rows = 4;
  @property({ type: Number, reflect: true }) minlength = -1;
  @property({ type: Number, reflect: true }) maxlength = -1;
  @property({ type: Boolean, reflect: true }) disabled = false;
  @property({ type: Boolean, reflect: true }) required = false;
  @property({ type: Boolean, reflect: true }) readonly = false;
  @property({ type: Boolean, reflect: true }) invalid = false;
  @property({ reflect: true }) resize: LwTextareaResize = 'vertical';
  @property({ reflect: true }) wrap: LwTextareaWrap = 'soft';

  @query('textarea') private textareaElement?: HTMLTextAreaElement;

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

  get labels() {
    return this.formController.internals.labels;
  }

  constructor() {
    super();
    this.formController = new FormAssociatedController(this);
  }

  connectedCallback() {
    super.connectedCallback();
    this.addEventListener('invalid', this.handleInvalid);
  }

  disconnectedCallback() {
    this.removeEventListener('invalid', this.handleInvalid);
    super.disconnectedCallback();
  }

  firstUpdated() {
    this.initialValue = this.value;
    this.syncValidity();
    this.syncFormValue();
  }

  updated(changedProperties: PropertyValues<this>) {
    if (changedProperties.has('value') && this.textareaElement?.value !== this.value) {
      this.textareaElement!.value = this.value;
    }
    this.syncValidity();
    this.syncFormValue();
  }

  formResetCallback() {
    this.showInvalid = false;
    this.value = this.initialValue;
  }

  formDisabledCallback(disabled: boolean) {
    this.formController.setDisabled(disabled);
  }

  formStateRestoreCallback(state: File | FormData | string | null) {
    if (typeof state === 'string') this.value = state;
  }

  focus(options?: FocusOptions) {
    this.textareaElement?.focus(options);
  }

  select() {
    this.textareaElement?.select();
  }

  setSelectionRange(start: number | null, end: number | null, direction?: 'forward' | 'backward' | 'none') {
    this.textareaElement?.setSelectionRange(start, end, direction);
  }

  setCustomValidity(message: string) {
    this.customValidityMessage = message;
    this.syncValidity();
  }

  setFormFieldContext({ label, message }: LwFormFieldContext) {
    this.fieldLabel = label?.textContent?.trim() ?? '';
    this.fieldMessage = message?.textContent?.trim() ?? '';
  }

  checkValidity() {
    return this.formController.internals.checkValidity?.() ?? this.textareaElement?.checkValidity() ?? true;
  }

  reportValidity() {
    const isValid = this.formController.internals.reportValidity?.()
      ?? this.textareaElement?.reportValidity()
      ?? true;
    if (!isValid) this.focus();
    return isValid;
  }

  private handleInvalid = (event: Event) => {
    if (event.target !== this) return;
    this.showInvalid = true;
    this.syncValidity();
    this.focus();
  };

  private handleInput = (event: Event) => {
    this.value = (event.currentTarget as HTMLTextAreaElement).value;
    this.syncFormValue();
    redispatchNativeEvent(this, 'input');
  };

  private handleChange = () => {
    this.showInvalid = true;
    this.syncValidity();
    redispatchNativeEvent(this, 'change');
  };

  private syncFormValue() {
    this.formController.setValue((this.disabled || this.formController.disabled) || !this.name ? null : this.value, this.value);
  }

  private syncValidity() {
    const control = this.textareaElement;
    if (!control) return;

    control.setCustomValidity(this.customValidityMessage);
    let isValid: boolean;
    if (this.invalid) {
      const message = this.fieldMessage || 'Enter a valid value.';
      this.formController.internals.setValidity({ customError: true }, message, control);
      isValid = false;
    } else {
      isValid = this.formController.setValidity(control);
    }

    control.toggleAttribute('aria-invalid', !isValid);
    this.toggleAttribute('data-invalid', !isValid && (this.invalid || this.showInvalid));
  }

  render() {
    return html`
      <textarea
        id=${this.controlId}
        part="control"
        .value=${this.value}
        placeholder=${ifDefined(this.placeholder || undefined)}
        autocomplete=${ifDefined(this.autocomplete || undefined)}
        aria-label=${ifDefined(this.fieldLabel || undefined)}
        aria-description=${ifDefined(this.fieldMessage || undefined)}
        rows=${Math.max(1, this.rows)}
        minlength=${ifDefined(this.minlength >= 0 ? this.minlength : undefined)}
        maxlength=${ifDefined(this.maxlength >= 0 ? this.maxlength : undefined)}
        wrap=${this.wrap}
        ?disabled=${this.disabled || this.formController.disabled}
        ?required=${this.required}
        ?readonly=${this.readonly}
        @input=${this.handleInput}
        @change=${this.handleChange}
      ></textarea>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'lw-textarea': LwTextarea;
  }
}
