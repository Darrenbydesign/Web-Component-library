import { LitElement, html, type PropertyValues } from "lit";
import { customElement, property } from "lit/decorators.js";

import {
  makeStyles,
  sharedStyles,
  tokenStyles,
} from "../../../styles/style-utils";
import cssText from "./lw-side-nav-item.css?raw";

type ComposedControl = HTMLElement & {
  controlElement?: HTMLElement | null;
  updateComplete?: Promise<unknown>;
};

@customElement("lw-side-nav-item")
export class LwSideNavItem extends LitElement {
  static styles = [tokenStyles, sharedStyles, makeStyles(cssText)];

  @property({ type: Boolean, reflect: true }) collapsible = false;
  @property({ type: Boolean, reflect: true }) expanded = false;

  private primaryElement: ComposedControl | null = null;
  private readonly pendingControlUpdates = new WeakSet<ComposedControl>();
  private readonly compositionObserver = new MutationObserver(() =>
    this.syncComposition(),
  );

  connectedCallback() {
    super.connectedCallback();
    this.syncComposition();
    this.compositionObserver.observe(this, {
      attributes: true,
      attributeFilter: ["aria-current"],
      childList: true,
      subtree: true,
    });
  }

  disconnectedCallback() {
    this.compositionObserver.disconnect();
    super.disconnectedCallback();
  }

  protected updated(changedProperties: PropertyValues<this>) {
    if (changedProperties.has("collapsible")) {
      this.syncComposition();
      return;
    }

    if (changedProperties.has("expanded")) {
      this.syncPrimaryControl();
      this.syncListVisibility();
    }
  }

  private getNestedLists() {
    return Array.from(this.children).filter(
      (child): child is HTMLElement =>
        child.localName === "lw-side-nav-list",
    );
  }

  private getPrimaryElement() {
    return (
      Array.from(this.children).find(
        (child): child is ComposedControl =>
          child instanceof HTMLElement &&
          child.localName !== "lw-side-nav-list" &&
          (!child.hasAttribute("slot") || child.slot === ""),
      ) ?? null
    );
  }

  private getControlElement(element: ComposedControl | null) {
    return element?.controlElement ?? element;
  }

  private syncPrimaryControl() {
    const element = this.primaryElement;
    const control = this.getControlElement(element);

    if (!control) return;

    if (control instanceof HTMLButtonElement && !control.hasAttribute("type")) {
      control.type = "button";
    }

    if (control !== element) {
      element?.removeAttribute("aria-expanded");
    }

    if (this.collapsible) {
      control.setAttribute("aria-expanded", String(this.expanded));
    } else {
      control.removeAttribute("aria-expanded");
    }

    if (
      control === element &&
      element?.updateComplete &&
      !this.pendingControlUpdates.has(element)
    ) {
      this.pendingControlUpdates.add(element);
      void element.updateComplete.then(() => {
        this.pendingControlUpdates.delete(element);
        if (element === this.primaryElement) {
          const resolvedControl = this.getControlElement(element);
          if (resolvedControl !== element) {
            this.syncPrimaryControl();
          }
        }
      });
    }
  }

  private syncListVisibility() {
    for (const list of this.getNestedLists()) {
      list.toggleAttribute(
        "data-lw-side-nav-collapsed",
        this.collapsible && !this.expanded,
      );
    }
  }

  private syncComposition() {
    const nestedLists = this.getNestedLists();

    for (const list of nestedLists) {
      if (list.slot !== "list") {
        list.slot = "list";
      }
    }

    const nextPrimaryElement = this.getPrimaryElement();
    if (this.primaryElement !== nextPrimaryElement) {
      this.getControlElement(this.primaryElement)?.removeAttribute(
        "aria-expanded",
      );
      this.primaryElement?.removeAttribute("aria-expanded");
      this.primaryElement = nextPrimaryElement;
    }
    this.syncPrimaryControl();
    this.syncListVisibility();

    const hasCurrentDescendant = nestedLists.some((list) =>
      Boolean(list.querySelector("[aria-current]")),
    );
    this.toggleAttribute("data-current-parent", hasCurrentDescendant);

    if (this.collapsible && hasCurrentDescendant && !this.expanded) {
      queueMicrotask(() => {
        if (
          this.collapsible &&
          this.hasAttribute("data-current-parent") &&
          !this.expanded
        ) {
          this.expanded = true;
        }
      });
    }
  }

  private handleSlotChange = () => {
    this.syncComposition();
  };

  private handlePrimaryClick = () => {
    if (this.collapsible) {
      this.expanded = !this.expanded;
    }
  };

  render() {
    return html`
      <div class="item-row">
        <slot name="leading-action"></slot>
        <slot
          @click=${this.handlePrimaryClick}
          @slotchange=${this.handleSlotChange}
        ></slot>
        <slot name="supporting-text"></slot>
        <span
          class="indicator"
          aria-hidden="true"
          ?hidden=${!this.collapsible}
        ></span>
        <slot name="trailing-action"></slot>
      </div>
      <slot name="list" @slotchange=${this.handleSlotChange}></slot>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "lw-side-nav-item": LwSideNavItem;
  }
}
