import { LitElement, html } from "lit";
import { customElement } from "lit/decorators.js";

import {
  makeStyles,
  sharedStyles,
  tokenStyles,
} from "../../../styles/style-utils";
import cssText from "./lw-side-nav-category.css?raw";

@customElement("lw-side-nav-category")
export class LwSideNavCategory extends LitElement {
  static styles = [tokenStyles, sharedStyles, makeStyles(cssText)];

  render() {
    return html`<slot></slot>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "lw-side-nav-category": LwSideNavCategory;
  }
}
