import { LitElement, html } from "lit";
import { customElement, property } from "lit/decorators.js";

import {
  makeStyles,
  sharedStyles,
  tokenStyles,
} from "../../../styles/style-utils";
import cssText from "./lw-card-media.css?raw";

export type LwCardMediaSize = "small" | "medium" | "large" | "full";
export type LwCardMediaShape = "rounded" | "square" | "circle";

@customElement("lw-card-media")
export class LwCardMedia extends LitElement {
  static styles = [tokenStyles, sharedStyles, makeStyles(cssText)];

  @property({ reflect: true }) size: LwCardMediaSize = "full";
  @property({ reflect: true }) shape: LwCardMediaShape = "rounded";

  connectedCallback() {
    super.connectedCallback();
    if (!this.hasAttribute("role")) {
      this.setAttribute("role", "figure");
    }
    if (!this.hasAttribute("slot")) {
      this.setAttribute("slot", "media");
    }
    if (!this.hasAttribute("aria-label")) {
      this.setAttribute("aria-label", "Card media");
    }
  }
  render() {
    return html`<slot></slot> `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "lw-card-media": LwCardMedia;
  }
}
