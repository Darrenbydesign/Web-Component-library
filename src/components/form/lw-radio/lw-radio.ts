import { LitElement, html } from 'lit';
import { customElement, property, query } from 'lit/decorators.js';
import { ifDefined } from 'lit/directives/if-defined.js';

import { makeStyles, sharedStyles, tokenStyles } from '../../../styles/style-utils';
import { booleanFormValue, FormAssociatedController, redispatchNativeEvent } from '../utils/form-utils';
import cssText from './lw-radio.css?raw';

@customElement('lw-radio')
export class LwRadio extends LitElement {
  static formAssociated = true;
  static styles = [tokenStyles, sharedStyles, makeStyles(cssText)];

  private formController: FormAssociatedController;
  private initialChecked = false;

  @property({ reflect: true }) name = '';
  @property({ reflect: true }) value = 'on';
  @property({ reflect: true }) label = '';
  @property({ type: Boolean, reflect: true }) checked = false;
  @property({ type: Boolean, reflect: true }) disabled = false;
  @property({ type: Boolean, reflect: true }) required = false;

  @query('input') private inputElement?: HTMLInputElement;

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
    this.disabled = disabled;
    this.formController.setDisabled(disabled);
  }

  focus(options?: FocusOptions) {
    this.inputElement?.focus(options);
  }

  private handleChange = (event: Event) => {
    this.checked = (event.currentTarget as HTMLInputElement).checked;
    this.uncheckGroupPeers();
    this.syncFormValue();
    redispatchNativeEvent(this, 'input');
    redispatchNativeEvent(this, 'change');
  };

  private uncheckGroupPeers() {
    if (!this.checked || !this.name) return;

    const root = this.getRootNode() as Document | ShadowRoot;

    for (const radio of Array.from(root.querySelectorAll<LwRadio>('lw-radio'))) {
      if (radio !== this && radio.name === this.name) {
        radio.checked = false;
      }
    }
  }

  private syncFormValue() {
    this.formController.setValue(booleanFormValue(this.checked, this.value));
  }

  private syncValidity() {
    if (!this.inputElement) return;

    this.formController.setValidity(this.inputElement);
  }

  render() {
    return html`
      <label>
        <input
          type="radio"
          name=${ifDefined(this.name || undefined)}
          value=${this.value}
          .checked=${this.checked}
          ?disabled=${this.disabled}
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
    'lw-radio': LwRadio;
  }
}
