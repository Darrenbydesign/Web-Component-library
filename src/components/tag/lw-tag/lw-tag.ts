import { LitElement, html } from "lit";
import { customElement, property, query } from "lit/decorators.js";
import { ifDefined } from "lit/directives/if-defined.js";
import {
  makeStyles,
  sharedStyles,
  tokenStyles,
} from "../../../styles/style-utils";
import cssText from "./lw-tag.css?raw";
export type LwSemanticState =
  | "generic"
  | "info"
  | "success"
  | "warning"
  | "error";
export type LwTagVariant = "tag" | "badge";
@customElement("lw-tag")
export class LwTag extends LitElement {
  static styles = [tokenStyles, sharedStyles, makeStyles(cssText)];
  /** Use `badge` for compact count/status treatments without changing semantics. */
  @property({ reflect: true }) variant: LwTagVariant = "tag";
  @property({ reflect: true }) state: LwSemanticState = "generic";
  @property({ type: Boolean, reflect: true }) actionable = false;
  @property({ type: Boolean, reflect: true }) toggle = false;
  @property({ type: Boolean, reflect: true }) pressed = false;
  @property({ type: Boolean, reflect: true }) disabled = false;
  @query("button") private buttonElement?: HTMLButtonElement;
  get controlElement() {
    return this.buttonElement ?? null;
  }
  focus(options?: FocusOptions) {
    this.buttonElement?.focus(options);
  }
  private handleClick = () => {
    if (this.toggle && !this.disabled) this.pressed = !this.pressed;
  };
  render() {
    return this.actionable ?
        html`<button
          type="button"
          aria-pressed=${ifDefined(this.toggle ? String(this.pressed) : undefined)}
          ?disabled=${this.disabled}
          @click=${this.handleClick}
        >
          <slot></slot>
        </button>`
      : html`<span><slot></slot></span>`;
  }
}
declare global {
  interface HTMLElementTagNameMap {
    "lw-tag": LwTag;
  }
}
