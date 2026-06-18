import { LitElement, html } from "lit";
import { customElement } from "lit/decorators.js";

import {
  makeStyles,
  sharedStyles,
  tokenStyles,
} from "../../../styles/style-utils";
import cssText from "./lw-list-item.css?raw";

@customElement("lw-list-item")
export class LwListItem extends LitElement {
  static styles = [tokenStyles, sharedStyles, makeStyles(cssText)];

  connectedCallback() {
    super.connectedCallback();

    if (!this.hasAttribute("role")) {
      this.setAttribute("role", "listitem");
    }
  }

  render() {
    return html`
      <slot name="media"></slot>
      <div class="content">
        <slot name="header"></slot>
        <slot></slot>
        <slot name="footer"></slot>
      </div>
      <div class="actions">
        <slot name="actions"></slot>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "lw-list-item": LwListItem;
  }
}
