import { LitElement, html, nothing } from "lit";
import {
  customElement,
  property,
  queryAssignedNodes,
  state,
} from "lit/decorators.js";

import {
  makeStyles,
  sharedStyles,
  tokenStyles,
} from "../../styles/style-utils";
import cssText from "./lw-card-media.css?raw";

export type LwCardMediaSize = "small" | "medium" | "large" | "full";
export type LwCardMediaShape = "rounded" | "square" | "circle";

@customElement("lw-card-media")
export class LwCardMedia extends LitElement {
  static styles = [tokenStyles, sharedStyles, makeStyles(cssText)];

  @property({ reflect: true }) size: LwCardMediaSize = "full";
  @property({ reflect: true }) shape: LwCardMediaShape = "rounded";

  @state() private hasCaptionSlot = false;

  @queryAssignedNodes({ slot: "caption", flatten: true })
  private captionSlotNodes!: Array<Node>;

  private handleCaptionSlotChange() {
    this.hasCaptionSlot = this.captionSlotNodes.some((node) => {
      return (
        node.nodeType !== Node.TEXT_NODE || Boolean(node.textContent?.trim())
      );
    });
  }

  render() {
    return html`
      <figure aria-label="Card media">
        <slot></slot>
      </figure>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "lw-card-media": LwCardMedia;
  }
}
