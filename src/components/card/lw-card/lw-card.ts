import { LitElement, html } from "lit";
import { customElement, property } from "lit/decorators.js";

import {
  makeStyles,
  sharedStyles,
  tokenStyles,
} from "../../../styles/style-utils";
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
      ${this.orientation === "horizontal" ?
        html`
          <slot name="media"></slot>
          <div class="card-body">
            <slot name="header"></slot>
            <slot></slot>
            <slot name="footer"></slot>
          </div>
        `
      : html`
          <slot name="media"></slot>
          <slot name="header"></slot>
          <div class="card-body">
            <slot></slot>
          </div>
          <slot name="footer"></slot>
        `}
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "lw-card": LwCard;
  }
}
