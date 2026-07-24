import { LitElement, html } from "lit";
import { customElement, property } from "lit/decorators.js";
import { ifDefined } from "lit/directives/if-defined.js";
import {
  makeStyles,
  sharedStyles,
  tokenStyles,
} from "../../../styles/style-utils";
import cssText from "./lw-progress.css?raw";
export type LwProgressMode = "indeterminate" | "metered";
@customElement("lw-progress")
export class LwProgress extends LitElement {
  static styles = [tokenStyles, sharedStyles, makeStyles(cssText)];
  @property({ reflect: true }) mode: LwProgressMode = "indeterminate";
  @property({ type: Number }) value = 0;
  @property({ type: Number }) max = 100;
  @property() label = "Progress";
  render() {
    const max = this.max > 0 ? this.max : 100;
    const value =
      this.mode === "metered" ?
        Math.min(Math.max(this.value, 0), max)
      : undefined;
    const percent = value === undefined ? 0 : Math.round((value / max) * 100);
    return html`<div class="label-row">
        <span id="label"><slot name="label">${this.label}</slot></span
        >${this.mode === "metered" ?
          html`<span aria-hidden="true">${percent}%</span>`
        : null}
      </div>
      <progress aria-labelledby="label" value=${ifDefined(value)} max=${max}>
        ${percent}%
      </progress>`;
  }
}
declare global {
  interface HTMLElementTagNameMap {
    "lw-progress": LwProgress;
  }
}
