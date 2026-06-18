import { LitElement, html } from "lit";
import { customElement, property, query } from "lit/decorators.js";
import { ifDefined } from "lit/directives/if-defined.js";

import {
  makeStyles,
  sharedStyles,
  tokenStyles,
} from "../../../styles/style-utils";
import { FormAssociatedController, redispatchNativeEvent } from "../utils/form-utils";
import cssText from "./lw-form-control.css?raw";

export type LwFormControlType =
  | "text"
  | "password"
  | "search"
  | "datetime-local"
  | "month"
  | "year"
  | "email"
  | "tel"
  | "url"
  | "number"
  | "time";

@customElement("lw-form-control")
export class LwFormControl extends LitElement {
  static formAssociated = true;
  static styles = [tokenStyles, sharedStyles, makeStyles(cssText)];

  private formController: FormAssociatedController;
  private initialValue = "";

  @property({ reflect: true }) type: LwFormControlType = "text";
  @property({ reflect: true }) name = "";
  @property({ reflect: true }) value = "";
  @property({ reflect: true }) label = "";
  @property({ reflect: true }) placeholder = "";
  @property({ reflect: true }) min = "";
  @property({ reflect: true }) max = "";
  @property({ reflect: true }) step = "";
  @property({ reflect: true }) autocomplete = "";
  @property({ reflect: true }) message = "";
  @property({ type: Boolean, reflect: true }) disabled = false;
  @property({ type: Boolean, reflect: true }) required = false;
  @property({ type: Boolean, reflect: true }) readonly = false;
  @property({ type: Boolean, reflect: true }) invalid = false;

  @query("input") private inputElement?: HTMLInputElement;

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
    this.disabled = disabled;
    this.formController.setDisabled(disabled);
  }

  focus(options?: FocusOptions) {
    this.inputElement?.focus(options);
  }

  private get nativeType() {
    return this.type === "year" ? "number" : this.type;
  }

  private handleInput = (event: Event) => {
    this.value = (event.currentTarget as HTMLInputElement).value;
    this.syncFormValue();
    redispatchNativeEvent(this, "input");
  };

  private handleChange = () => {
    this.syncValidity();
    redispatchNativeEvent(this, "change");
  };

  private syncFormValue() {
    this.formController.setValue(this.value);
  }

  private syncValidity() {
    if (!this.inputElement) return;
    this.invalid = !this.formController.setValidity(this.inputElement);
  }

  render() {
    const min = this.type === "year" && !this.min ? "0" : this.min || undefined;
    const step =
      this.type === "year" && !this.step ? "1" : this.step || undefined;

    return html`
      <label>
        ${this.label ? html`<span>${this.label}</span>` : null}
        <input
          class="control"
          type=${this.nativeType}
          name=${ifDefined(this.name || undefined)}
          .value=${this.value}
          placeholder=${ifDefined(this.placeholder || undefined)}
          min=${ifDefined(min)}
          max=${ifDefined(this.max || undefined)}
          step=${ifDefined(step)}
          autocomplete=${ifDefined(this.autocomplete || undefined)}
          ?disabled=${this.disabled}
          ?required=${this.required}
          ?readonly=${this.readonly}
          @input=${this.handleInput}
          @change=${this.handleChange}
        />
      </label>
      ${this.message ? html`<div class="message">${this.message}</div>` : null}
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "lw-form-control": LwFormControl;
  }
}
