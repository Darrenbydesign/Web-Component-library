import { LitElement, html } from "lit";
import { customElement, property } from "lit/decorators.js";
import { ifDefined } from "lit/directives/if-defined.js";

import {
  makeStyles,
  sharedStyles,
  tokenStyles,
} from "../../styles/style-utils";
import cssText from "./lw-card-group.css?raw";

@customElement("lw-card-group")
export class LwCardGroup extends LitElement {
  static styles = [tokenStyles, sharedStyles, makeStyles(cssText)];

  @property({ reflect: true }) label = "";

  render() {
    return html`
      <section class="group" aria-label=${ifDefined(this.label || undefined)}>
        <slot></slot>
      </section>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "lw-card-group": LwCardGroup;
  }
}
