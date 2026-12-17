import { LitElement, html } from 'lit';
import { customElement, property, query, state } from 'lit/decorators.js';
import { ifDefined } from 'lit/directives/if-defined.js';

import { makeStyles, sharedStyles, tokenStyles } from '../../../styles/style-utils';
import { FormAssociatedController, redispatchNativeEvent } from '../utils/form-utils';
import type { LwFormFieldContext } from '../lw-form-group/lw-form-group';
import cssText from './lw-slider.css?raw';

@customElement('lw-slider')
export class LwSlider extends LitElement {
  static formAssociated = true;
  static styles = [tokenStyles, sharedStyles, makeStyles(cssText)];
  private static nextId = 0;

  private formController: FormAssociatedController;
  private initialValue = '50';
  private readonly controlId = `lw-slider-${++LwSlider.nextId}`;
  private readonly messageId = `${this.controlId}-message`;
  private readonly outputId = `${this.controlId}-value`;
  @state() private fieldLabel = '';
  @state() private fieldMessage = '';

  @property({ reflect: true }) name = '';
  @property({ reflect: true }) value = '50';
  @property({ reflect: true }) label = '';
  @property({ reflect: true }) min = '0';
  @property({ reflect: true }) max = '100';
  @property({ reflect: true }) step = '1';
  @property({ reflect: true }) message = '';
  @property({ type: Boolean, reflect: true }) disabled = false;
  @property({ type: Boolean, reflect: true }) required = false;
  @property({ type: Boolean, reflect: true }) invalid = false;

  @query('input') private inputElement?: HTMLInputElement;

  constructor() {
    super();
    this.formController = new FormAssociatedController(this);
  }

  firstUpdated() {
    this.initialValue = this.value;
    this.syncFormValue();
  }

  updated() {
    this.syncValidity();
    this.syncFormValue();
  }

  formResetCallback() {
    this.value = this.initialValue;
  }

  formDisabledCallback(disabled: boolean) {
    this.formController.setDisabled(disabled);
  }

  focus(options?: FocusOptions) {
    this.inputElement?.focus(options);
  }

  setFormFieldContext({ label, message }: LwFormFieldContext) {
    this.fieldLabel = label?.textContent?.trim() ?? '';
    this.fieldMessage = message?.textContent?.trim() ?? '';
  }

  private handleInput = (event: Event) => {
    this.value = (event.currentTarget as HTMLInputElement).value;
    this.syncFormValue();
    redispatchNativeEvent(this, 'input');
  };

  private handleChange = () => {
    this.syncValidity();
    redispatchNativeEvent(this, 'change');
  };

  private syncFormValue() {
    this.formController.setValue(this.value);
  }

  private syncValidity() {
    if (!this.inputElement) return;
    const isInvalid = this.invalid || !this.formController.setValidity(this.inputElement);

    if (isInvalid) {
      this.inputElement.setAttribute('aria-invalid', 'true');
    } else {
      this.inputElement.removeAttribute('aria-invalid');
    }

    this.toggleAttribute('data-invalid', isInvalid);
  }

  render() {
    return html`
      <label for=${this.controlId} class=${this.fieldLabel ? 'value-only' : ''}>
        ${this.label && !this.fieldLabel ? html`<span>${this.label}</span>` : null}
        <output id=${this.outputId} for=${this.controlId}>${this.value}</output>
      </label>
      <input
        id=${this.controlId}
        type="range"
        name=${ifDefined(this.name || undefined)}
        .value=${this.value}
        min=${ifDefined(this.min || undefined)}
        max=${ifDefined(this.max || undefined)}
        step=${ifDefined(this.step || undefined)}
        aria-label=${ifDefined(this.fieldLabel || undefined)}
        aria-description=${ifDefined(this.fieldMessage || undefined)}
        aria-describedby=${ifDefined(this.message ? this.messageId : undefined)}
        aria-invalid=${ifDefined(this.invalid ? 'true' : undefined)}
        ?disabled=${this.disabled || this.formController.disabled}
        ?required=${this.required}
        @input=${this.handleInput}
        @change=${this.handleChange}
      />
      ${this.message ? html`<div class="message" id=${this.messageId}>${this.message}</div>` : null}
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'lw-slider': LwSlider;
  }
}
