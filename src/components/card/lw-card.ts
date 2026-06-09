import { LitElement, html } from "lit";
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
import cssText from "./lw-card.css?raw";

export type LwCardOrientation = "vertical" | "horizontal";
export type LwCardMediaPosition = "start" | "center" | "end";

@customElement("lw-card")
export class LwCard extends LitElement {
  static styles = [tokenStyles, sharedStyles, makeStyles(cssText)];

  @property({ reflect: true }) orientation: LwCardOrientation = "vertical";
  @property({ attribute: "media-position", reflect: true })
  mediaPosition: LwCardMediaPosition = "start";

  @state() private hasHeader = false;
  @state() private hasFooter = false;

  @queryAssignedNodes({ slot: "header", flatten: true })
  private headerSlotNodes!: Array<Node>;

  @queryAssignedNodes({ slot: "media", flatten: true })
  private mediaSlotNodes!: Array<Node>;

  @queryAssignedNodes({ slot: "footer", flatten: true })
  private footerSlotNodes!: Array<Node>;

  private hasSlotContent(nodes: Array<Node>) {
    return nodes.some(
      (node) =>
        node.nodeType !== Node.TEXT_NODE || Boolean(node.textContent?.trim()),
    );
  }

  private handleSlotChange = () => {
    this.hasHeader = this.hasSlotContent(this.headerSlotNodes);
    this.hasMedia = this.hasSlotContent(this.mediaSlotNodes);
    this.hasFooter = this.hasSlotContent(this.footerSlotNodes);
  };

  render() {
    return html`
      <article class="card">
        <header class="header" ?hidden=${!this.hasHeader}>
          <slot name="header" @slotchange=${this.handleSlotChange}></slot>
        </header>

        <slot name="media" @slotchange=${this.handleSlotChange}></slot>

        <section class="content" aria-label="Card content">
          <slot></slot>
        </section>
        <footer class="footer" ?hidden=${!this.hasFooter}>
          <slot name="footer" @slotchange=${this.handleSlotChange}></slot>
        </footer>
      </article>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "lw-card": LwCard;
  }
}
