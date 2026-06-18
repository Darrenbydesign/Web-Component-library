import { LitElement, html, nothing } from "lit";
import { customElement, property } from "lit/decorators.js";

import {
  makeStyles,
  sharedStyles,
  tokenStyles,
} from "../../../styles/style-utils";
import cssText from "./lw-card-footer.css?raw";

@customElement("lw-card-footer")
export class LwCardFooter extends LitElement {
  static styles = [tokenStyles, sharedStyles, makeStyles(cssText)];

  connectedCallback() {
    super.connectedCallback();
    if (!this.hasAttribute("slot")) {
      this.setAttribute("slot", "footer");
    }
  }

  render() {
    return html`
      <footer>
        <slot></slot>
        <div class="action-container">
          <slot name="actions"></slot>
        </div>
      </footer>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "lw-card-footer": LwCardFooter;
  }
}
