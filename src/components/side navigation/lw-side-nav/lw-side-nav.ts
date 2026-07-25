import { LitElement, html } from "lit";
import { customElement, property } from "lit/decorators.js";

import {
  makeStyles,
  sharedStyles,
  tokenStyles,
} from "../../../styles/style-utils";
import cssText from "./lw-side-nav.css?raw";

export type LwSideNavFooterVariant = "plain" | "divided" | "sticky";
export type LwSideNavSublistVariant = "indented" | "compact" | "grouped";

@customElement("lw-side-nav")
export class LwSideNav extends LitElement {
  static styles = [tokenStyles, sharedStyles, makeStyles(cssText)];

  private managesAriaLabel = false;

  @property({ reflect: true }) label = "";
  @property({ attribute: "footer-variant", reflect: true })
  footerVariant: LwSideNavFooterVariant = "plain";
  @property({ attribute: "sublist-variant", reflect: true })
  sublistVariant: LwSideNavSublistVariant = "indented";

  connectedCallback() {
    super.connectedCallback();

    if (!this.hasAttribute("role")) {
      this.setAttribute("role", "navigation");
    }

    this.syncAccessibility();
  }

  protected updated(changedProperties: Map<string, unknown>) {
    if (changedProperties.has("label")) {
      this.syncAccessibility();
    }
  }

  private syncAccessibility() {
    if (this.label) {
      this.setAttribute("aria-label", this.label);
      this.managesAriaLabel = true;
    } else if (this.managesAriaLabel) {
      this.removeAttribute("aria-label");
      this.managesAriaLabel = false;
    }
  }

  render() {
    return html`
      <slot name="header"></slot>
      <slot></slot>
      <slot name="footer"></slot>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "lw-side-nav": LwSideNav;
  }
}
