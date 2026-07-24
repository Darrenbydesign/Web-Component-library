import { LitElement, html } from "lit";
import { customElement } from "lit/decorators.js";

import {
  makeStyles,
  sharedStyles,
} from "../../../styles/style-utils";
import cssText from "./lw-side-nav-list.css?raw";

@customElement("lw-side-nav-list")
export class LwSideNavList extends LitElement {
  static styles = [sharedStyles, makeStyles(cssText)];

  private readonly managedItems = new Set<HTMLElement>();
  private readonly childObserver = new MutationObserver(() =>
    this.syncItemSemantics(),
  );

  connectedCallback() {
    super.connectedCallback();

    if (!this.hasAttribute("role")) {
      this.setAttribute("role", "list");
    }

    this.syncItemSemantics();
    this.childObserver.observe(this, { childList: true });
  }

  disconnectedCallback() {
    this.childObserver.disconnect();
    super.disconnectedCallback();
  }

  private syncItemSemantics() {
    const currentItems = new Set(
      Array.from(this.children).filter(
        (child): child is HTMLElement =>
          child instanceof HTMLElement &&
          child.localName === "lw-side-nav-item",
      ),
    );

    for (const item of this.managedItems) {
      if (!currentItems.has(item)) {
        item.removeAttribute("role");
        this.managedItems.delete(item);
      }
    }

    for (const item of currentItems) {
      if (!item.hasAttribute("role")) {
        item.setAttribute("role", "listitem");
        this.managedItems.add(item);
      }
    }
  }

  private handleSlotChange = () => {
    this.syncItemSemantics();
  };

  render() {
    return html`<slot @slotchange=${this.handleSlotChange}></slot>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "lw-side-nav-list": LwSideNavList;
  }
}
