import { LitElement, html } from "lit";
import { customElement, property, query, state } from "lit/decorators.js";
import { ifDefined } from "lit/directives/if-defined.js";

import {
  makeStyles,
  sharedStyles,
  tokenStyles,
} from "../../../styles/style-utils";
import { FormAssociatedController, redispatchNativeEvent } from "../utils/form-utils";
import type { LwFormFieldContext } from "../lw-form-group/lw-form-group";
import cssText from "./lw-form-control.css?raw";

// Dedicated elements cover button, checkbox, radio, range, and image use cases.
export type LwFormControlType =
  | "text"
  | "password"
  | "search"
  | "date"
  | "datetime-local"
  | "month"
  | "week"
  | "email"
  | "tel"
  | "url"
  | "number"
  | "time";

@customElement("lw-form-control")
export class LwFormControl extends LitElement {
  static formAssociated = true;
  static styles = [tokenStyles, sharedStyles, makeStyles(cssText)];
  private static nextId = 0;

  private formController: FormAssociatedController;
  private initialValue = "";
  private readonly controlId = `lw-form-control-${++LwFormControl.nextId}`;
  private readonly messageId = `${this.controlId}-message`;
  @state() private fieldLabel = "";
  @state() private fieldMessage = "";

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

  setFormFieldContext({ label, message }: LwFormFieldContext) {
    this.fieldLabel = label?.textContent?.trim() ?? "";
    this.fieldMessage = message?.textContent?.trim() ?? "";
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
    const isInvalid = this.invalid || !this.formController.setValidity(this.inputElement);

    if (isInvalid) {
      this.inputElement.setAttribute("aria-invalid", "true");
    } else {
      this.inputElement.removeAttribute("aria-invalid");
    }

    this.toggleAttribute("data-invalid", isInvalid);
  }

  render() {
    return html`
      <label>
        ${this.label && !this.fieldLabel ? html`<span>${this.label}</span>` : null}
        <input
          class="control"
          id=${this.controlId}
          type=${this.type}
          name=${ifDefined(this.name || undefined)}
          .value=${this.value}
          placeholder=${ifDefined(this.placeholder || undefined)}
          aria-label=${ifDefined(this.fieldLabel || undefined)}
          aria-description=${ifDefined(this.fieldMessage || undefined)}
          aria-describedby=${ifDefined(this.message ? this.messageId : undefined)}
          aria-invalid=${ifDefined(this.invalid ? "true" : undefined)}
          min=${ifDefined(this.min || undefined)}
          max=${ifDefined(this.max || undefined)}
          step=${ifDefined(this.step || undefined)}
          autocomplete=${ifDefined(this.autocomplete || undefined)}
          ?disabled=${this.disabled}
          ?required=${this.required}
          ?readonly=${this.readonly}
          @input=${this.handleInput}
          @change=${this.handleChange}
        />
      </label>
      ${this.message ? html`<div class="message" id=${this.messageId}>${this.message}</div>` : null}
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "lw-form-control": LwFormControl;
  }
}
