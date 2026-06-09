import { LitElement, html, nothing } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { ifDefined } from 'lit/directives/if-defined.js';

import { makeStyles, sharedStyles, tokenStyles } from '../../styles/style-utils';
import cssText from './lw-list-media.css?raw';

export type LwListMediaSize = 'sm' | 'md' | 'lg';
export type LwListMediaShape = 'square' | 'circle';

@customElement('lw-list-media')
export class LwListMedia extends LitElement {
  static styles = [tokenStyles, sharedStyles, makeStyles(cssText)];

  @property({ reflect: true }) src = '';
  @property({ reflect: true }) alt = '';
  @property({ reflect: true }) icon = '';
  @property({ reflect: true }) initials = '';
  @property({ reflect: true }) size: LwListMediaSize = 'md';
  @property({ reflect: true }) shape: LwListMediaShape = 'square';

  render() {
    if (this.src) {
      return html`<img src=${this.src} alt=${ifDefined(this.alt || undefined)} />`;
    }

    return html`
      <slot>${this.icon || this.initials || nothing}</slot>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'lw-list-media': LwListMedia;
  }
}
