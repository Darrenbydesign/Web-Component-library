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

  private lastGroup: LwRadio[] = [];

  connectedCallback() {
    super.connectedCallback();
    this.requestUpdate();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.refreshPreviousGroup();
  }

  formAssociatedCallback() {
    this.requestUpdate();
  }

  private refreshPreviousGroup() {
    const peer = this.lastGroup.find(radio => radio !== this && radio.isConnected);
    this.lastGroup = [];
    peer?.requestUpdate();
  }

  firstUpdated() {
    this.initialChecked = this.checked;
    this.syncFormValue();
  }

  updated() {
    if (!this.isConnected) return;
    this.syncGroup();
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

  private handleChange = (event: Event) => {
    this.checked = (event.currentTarget as HTMLInputElement).checked;
    this.syncGroup();
    this.syncFormValue();
    redispatchNativeEvent(this, 'input');
    redispatchNativeEvent(this, 'change');
  };

  private get group(): LwRadio[] {
    if (!this.name) return [this];
    const root = this.getRootNode() as Document | ShadowRoot;
    return Array.from(root.querySelectorAll<LwRadio>('lw-radio')).filter(
      radio => radio.name === this.name && radio.formController.internals.form === this.formController.internals.form
    );
  }

  private get enabled() {
    return !this.disabled && !this.formController.disabled;
  }

  private syncGroup() {
    const group = this.group;
    if (this.lastGroup.some(peer => !group.includes(peer))) this.refreshPreviousGroup();
    if (this.checked) {
      for (const peer of group) {
        if (peer !== this && peer.checked) {
          peer.checked = false;
          peer.syncFormValue();
        }
      }
    }
    const checked = group.find(radio => radio.checked);
    const tabStop = checked?.enabled ? checked : group.find(radio => radio.enabled);
    const required = !checked && group.some(radio => radio.required);
    for (const radio of group) {
      radio.lastGroup = group;
      if (!radio.inputElement) continue;
      radio.inputElement.tabIndex = radio === tabStop ? 0 : -1;
      radio.inputElement.required = required || (radio.required && radio.checked);
      radio.syncValidity();
    }
  }

  private handleKeyDown = (event: KeyboardEvent) => {
    if (!this.name || event.altKey || event.ctrlKey || event.metaKey) return;
    const keys = ['ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight'];
    if (!keys.includes(event.key)) return;
    const group = this.group.filter(radio => radio.enabled);
    if (!group.length) return;
    event.preventDefault();
    const direction = keys.indexOf(event.key) < 2 ? -1 : 1;
    const next = group[(group.indexOf(this) + direction + group.length) % group.length];
    next.focus();
    next.inputElement?.click();
  };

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
          ?disabled=${this.disabled || this.formController.disabled}
          ?required=${this.required}
          @keydown=${this.handleKeyDown}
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
