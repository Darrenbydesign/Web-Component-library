import { LitElement, html } from 'lit';
import { customElement, property, query } from 'lit/decorators.js';
import { ifDefined } from 'lit/directives/if-defined.js';

import { makeStyles, sharedStyles, tokenStyles } from '../../../styles/style-utils';
import { booleanFormValue, FormAssociatedController, redispatchNativeEvent } from '../utils/form-utils';
import cssText from './lw-checkbox.css?raw';

@customElement('lw-checkbox')
export class LwCheckbox extends LitElement {
  static formAssociated = true;
  static styles = [tokenStyles, sharedStyles, makeStyles(cssText)];

  protected formController: FormAssociatedController;
  protected initialChecked = false;

  @property({ reflect: true }) name = '';
  @property({ reflect: true }) value = 'on';
  @property({ reflect: true }) label = '';
  @property({ type: Boolean, reflect: true }) checked = false;
  @property({ type: Boolean, reflect: true }) disabled = false;
  @property({ type: Boolean, reflect: true }) required = false;

  @query('input') protected inputElement?: HTMLInputElement;

  constructor() {
    super();
    this.formController = new FormAssociatedController(this);
  }

  firstUpdated() {
    this.initialChecked = this.checked;
    this.syncFormValue();
  }

  updated() {
    this.syncValidity();
    this.syncFormValue();
  }

  formResetCallback() {
    this.checked = this.initialChecked;
  }

  formDisabledCallback(disabled: boolean) {
    this.formController.setDisabled(disabled);
  }

  focus(options?: FocusOptions) {
    this.inputElement?.focus(options);
  }

  protected handleChange = (event: Event) => {
    this.checked = (event.currentTarget as HTMLInputElement).checked;
    this.syncFormValue();
    redispatchNativeEvent(this, 'input');
    redispatchNativeEvent(this, 'change');
  };

  protected syncFormValue() {
    this.formController.setValue(booleanFormValue(this.checked, this.value));
  }

  protected syncValidity() {
    if (!this.inputElement) return;

    this.formController.setValidity(this.inputElement);
  }

  render() {
    return html`
      <label>
        <input
          type="checkbox"
          name=${ifDefined(this.name || undefined)}
          value=${this.value}
          .checked=${this.checked}
          ?disabled=${this.disabled || this.formController.disabled}
          ?required=${this.required}
          @change=${this.handleChange}
        />
        <span><slot>${this.label}</slot></span>
      </label>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'lw-checkbox': LwCheckbox;
  }
}
