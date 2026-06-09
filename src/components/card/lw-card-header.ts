import { LitElement, html } from "lit";
import { customElement, queryAssignedNodes } from "lit/decorators.js";

import {
  makeStyles,
  sharedStyles,
  tokenStyles,
} from "../../styles/style-utils";
import cssText from "./lw-card-header.css?raw";

@customElement("lw-card-header")
export class LwCardHeader extends LitElement {
  static styles = [tokenStyles, sharedStyles, makeStyles(cssText)];

  @queryAssignedNodes({ slot: "overline", flatten: true })
  private overlineSlotNodes!: Array<Node>;

  @queryAssignedNodes({ slot: "heading", flatten: true })
  private headingSlotNodes!: Array<Node>;

  @queryAssignedNodes({ slot: "subtitle", flatten: true })
  private subtitleSlotNodes!: Array<Node>;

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
