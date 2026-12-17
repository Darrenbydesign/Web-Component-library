import { LitElement, html } from "lit";
import { customElement, property } from "lit/decorators.js";

import {
  makeStyles,
  sharedStyles,
  tokenStyles,
} from "../../../styles/style-utils";
import cssText from "./lw-list.css?raw";

@customElement("lw-list")
export class LwList extends LitElement {
  static styles = [tokenStyles, sharedStyles, makeStyles(cssText)];

  @property({ reflect: true }) label = "";

  connectedCallback() {
    super.connectedCallback();

    if (!this.hasAttribute("role")) {
      this.setAttribute("role", "list");
    }

    if (this.label && !this.hasAttribute("aria-label")) {
      this.setAttribute("aria-label", this.label);
    }
  }

  updated(changedProperties: Map<string, unknown>) {
    if (
      changedProperties.has("label") &&
      this.label &&
      !this.hasAttribute("aria-label")
    ) {
      this.setAttribute("aria-label", this.label);
    }
  }

  render() {
    return html`
      <slot name="header"></slot>
      <slot></slot>
      <slot name="footer"></slot>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "lw-list": LwList;
  }
}
