import { LitElement, html } from "lit";
import { customElement, property } from "lit/decorators.js";

import {
  makeStyles,
  sharedStyles,
  tokenStyles,
} from "../../styles/style-utils";
import cssText from "./lw-card.css?raw";

export type LwCardOrientation = "vertical" | "horizontal";
export type LwCardMediaPosition = "start" | "center" | "end";

@customElement("lw-card")
export class LwCard extends LitElement {
  static styles = [tokenStyles, sharedStyles, makeStyles(cssText)];

  @property({ reflect: true }) orientation: LwCardOrientation = "vertical";
  @property({ attribute: "media-position", reflect: true })
  mediaPosition: LwCardMediaPosition = "start";

  render() {
    return html`
      <article class="card">
        <slot></slot>
      </article>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "lw-card": LwCard;
  }
}
