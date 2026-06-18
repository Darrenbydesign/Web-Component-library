import { LitElement, html } from 'lit';
import { customElement, property } from 'lit/decorators.js';

import { makeStyles, sharedStyles, tokenStyles } from '../../../styles/style-utils';
import cssText from './lw-list-media.css?raw';

export type LwListMediaSize = 'small' | 'medium' | 'large';
export type LwListMediaShape = 'square' | 'circle';

@customElement('lw-list-media')
export class LwListMedia extends LitElement {
  static styles = [tokenStyles, sharedStyles, makeStyles(cssText)];

  @property({ reflect: true }) size: LwListMediaSize = 'medium';
  @property({ reflect: true }) shape: LwListMediaShape = 'square';

  connectedCallback() {
    super.connectedCallback();

    if (!this.hasAttribute('slot')) {
      this.setAttribute('slot', 'media');
    }
  }

  render() {
    return html`<slot></slot>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'lw-list-media': LwListMedia;
  }
}
