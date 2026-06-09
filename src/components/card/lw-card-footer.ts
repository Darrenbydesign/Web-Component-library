import { LitElement, html, nothing } from "lit";
import { customElement, property } from "lit/decorators.js";

import {
  makeStyles,
  sharedStyles,
  tokenStyles,
} from "../../styles/style-utils";
import cssText from "./lw-card-footer.css?raw";

@customElement("lw-card-footer")
export class LwCardFooter extends LitElement {
  static styles = [tokenStyles, sharedStyles, makeStyles(cssText)];

  @property({ reflect: true }) text = "";

  render() {
    return html`
      <footer>
        <slot>${this.text || nothing}</slot>
      </footer>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "lw-card-footer": LwCardFooter;
  }
}
