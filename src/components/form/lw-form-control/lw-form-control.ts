import { LitElement, html, type PropertyValues } from "lit";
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
  | "time"
  | "file"
  | "color";

@customElement("lw-form-control")
export class LwFormControl extends LitElement {
  static formAssociated = true;
  static styles = [tokenStyles, sharedStyles, makeStyles(cssText)];
  private static nextId = 0;

  private formController: FormAssociatedController;
  private initialValue = "";
  private readonly controlId = `lw-form-control-${++LwFormControl.nextId}`;
  private readonly internalListId = `${this.controlId}-list`;
  private sourceDataList: HTMLDataListElement | null = null;
  private readonly dataListObserver = new MutationObserver(() => this.requestUpdate());
  @state() private fieldLabel = "";
  @state() private fieldMessage = "";

  @property({ reflect: true }) type: LwFormControlType = "text";
  @property({ reflect: true }) name = "";
  @property({ reflect: true }) value = "";
  @property({ reflect: true }) placeholder = "";
  @property({ reflect: true }) min = "";
  @property({ reflect: true }) max = "";
  @property({ reflect: true }) step = "";
  @property({ reflect: true }) autocomplete = "";
  @property({ reflect: true }) list = "";
  @property({ reflect: true }) accept = "";
  @property({ reflect: true }) capture = "";
  @property({ type: Boolean, reflect: true }) multiple = false;
  @property({ type: Boolean, reflect: true }) disabled = false;
  @property({ type: Boolean, reflect: true }) required = false;
  @property({ type: Boolean, reflect: true }) readonly = false;
  @property({ type: Boolean, reflect: true }) invalid = false;

  @query("input") private inputElement?: HTMLInputElement;

  constructor() {
    super();
    this.formController = new FormAssociatedController(this);
  }

  connectedCallback() {
    super.connectedCallback();
    if (this.hasUpdated) {
      this.syncDataList();
      this.requestUpdate();
    }
  }

  firstUpdated() {
    this.initialValue = this.value;
    this.syncFormValue();
  }

  protected willUpdate(changedProperties: PropertyValues<this>) {
    if (changedProperties.has("list") && this.isConnected) this.syncDataList();
  }

  updated() {
    this.syncValidity();
    this.syncFormValue();
  }

  disconnectedCallback() {
    this.dataListObserver.disconnect();
    super.disconnectedCallback();
  }

  formResetCallback() {
    this.value = this.initialValue;
    if (this.type === "file" && this.inputElement) this.inputElement.value = "";
  }

  formDisabledCallback(disabled: boolean) {
    this.formController.setDisabled(disabled);
  }

  focus(options?: FocusOptions) {
    this.inputElement?.focus(options);
  }

  activateFromLabel() {
    const input = this.inputElement;
    if (!input || input.disabled) return;

    input.focus();
    if (this.type !== "file" && this.type !== "color") return;

    if (typeof input.showPicker === "function") {
      try {
        input.showPicker();
        return;
      } catch {
        // Fall through when the browser exposes showPicker but cannot use it here.
      }
    }

    input.click();
  }

  setFormFieldContext({ label, message }: LwFormFieldContext) {
    this.fieldLabel = label?.textContent?.trim() ?? "";
    this.fieldMessage = message?.textContent?.trim() ?? "";
  }

  private handleInput = (event: Event) => {
    const input = event.currentTarget as HTMLInputElement;
    this.value = this.type === "file" ? "" : input.value;
    this.syncFormValue();
    redispatchNativeEvent(this, "input");
  };

  private handleChange = () => {
    this.syncValidity();
    this.syncFormValue();
    redispatchNativeEvent(this, "change");
  };

  private syncDataList() {
    this.dataListObserver.disconnect();
    this.sourceDataList = null;
    if (!this.list) return;

    const root = this.getRootNode();
    if (!(root instanceof Document || root instanceof ShadowRoot)) return;
    const candidate = root.getElementById(this.list);
    if (!(candidate instanceof HTMLDataListElement)) return;

    this.sourceDataList = candidate;
    this.dataListObserver.observe(candidate, {
      attributes: true,
      attributeFilter: ["disabled", "label", "value"],
      characterData: true,
      childList: true,
      subtree: true,
    });
  }

  private syncFormValue() {
    if (this.type === "file") {
      const files = this.inputElement?.files;
      if (!this.name || !files?.length) {
        this.formController.setValue(null);
        return;
      }

      const formData = new FormData();
      for (const file of Array.from(files)) formData.append(this.name, file, file.name);
      this.formController.setValue(formData, formData);
      return;
    }

    this.formController.setValue(
      this.type === "color" ? this.value || this.inputElement?.value || "#000000" : this.value,
    );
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
      <input
        class="control"
        id=${this.controlId}
        type=${this.type}
        name=${ifDefined(this.name || undefined)}
        .value=${this.type === "file" ? "" : this.type === "color" ? this.value || "#000000" : this.value}
        placeholder=${ifDefined(this.placeholder || undefined)}
        aria-label=${ifDefined(this.fieldLabel || undefined)}
        aria-description=${ifDefined(this.fieldMessage || undefined)}
        aria-invalid=${ifDefined(this.invalid ? "true" : undefined)}
        min=${ifDefined(this.min || undefined)}
        max=${ifDefined(this.max || undefined)}
        step=${ifDefined(this.step || undefined)}
        autocomplete=${ifDefined(this.autocomplete || undefined)}
        list=${ifDefined(this.sourceDataList ? this.internalListId : undefined)}
        accept=${ifDefined(this.accept || undefined)}
        capture=${ifDefined(this.capture || undefined)}
        ?disabled=${this.disabled || this.formController.disabled}
        ?required=${this.required}
        ?multiple=${this.multiple}
        ?readonly=${this.readonly}
        @input=${this.handleInput}
        @change=${this.handleChange}
      />
      ${this.sourceDataList
        ? html`
            <datalist id=${this.internalListId}>
              ${Array.from(this.sourceDataList.options).map((option) => html`
                <option
                  value=${option.value}
                  label=${ifDefined(option.hasAttribute("label") ? option.label : undefined)}
                  ?disabled=${option.disabled}
                >${option.textContent ?? ""}</option>
              `)}
            </datalist>
          `
        : null}
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "lw-form-control": LwFormControl;
  }
}
