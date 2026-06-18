import { LitElement, html } from "lit";
import { customElement } from "lit/decorators.js";

import {
  makeStyles,
  sharedStyles,
  tokenStyles,
} from "../../../styles/style-utils";
import cssText from "./lw-card-header.css?raw";

@customElement("lw-card-header")
export class LwCardHeader extends LitElement {
  static styles = [tokenStyles, sharedStyles, makeStyles(cssText)];

  connectedCallback() {
    super.connectedCallback();
    if (!this.hasAttribute("slot")) {
      this.setAttribute("slot", "header");
    }
  }
  render() {
    return html`
      <header>
        <slot name="overline"></slot>
        <slot></slot>
        <slot name="subtitle"></slot>
      </header>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "lw-card-header": LwCardHeader;
  }
}
