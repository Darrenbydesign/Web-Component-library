import { LitElement, html } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { makeStyles, sharedStyles, tokenStyles } from '../../../styles/style-utils';
import cssText from './lw-toast-region.css?raw';

export type LwToastRegionPlacement =
  | 'block-start-inline-start'
  | 'block-start-inline-end'
  | 'block-end-inline-start'
  | 'block-end-inline-end';

@customElement('lw-toast-region')
export class LwToastRegion extends LitElement {
  static styles = [tokenStyles, sharedStyles, makeStyles(cssText)];

  @property({ reflect: true }) placement: LwToastRegionPlacement = 'block-end-inline-end';

  connectedCallback() {
    super.connectedCallback();
    if (!this.hasAttribute('role')) this.setAttribute('role', 'region');
  }

  render() {
    return html`<slot></slot>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'lw-toast-region': LwToastRegion;
  }
}
