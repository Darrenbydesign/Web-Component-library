import { LitElement, html } from 'lit';
import { customElement, property } from 'lit/decorators.js';

import { makeStyles, sharedStyles, tokenStyles } from '../../../styles/style-utils';
import cssText from './lw-list-header.css?raw';

export type LwListHeaderDensity = 'comfortable' | 'compact';

@customElement('lw-list-header')
export class LwListHeader extends LitElement {
  static styles = [tokenStyles, sharedStyles, makeStyles(cssText)];

  @property({ reflect: true }) density: LwListHeaderDensity = 'comfortable';

  connectedCallback() {
    super.connectedCallback();

    if (!this.hasAttribute('slot')) {
      this.setAttribute('slot', 'header');
    }
  }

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
    'lw-list-header': LwListHeader;
  }
}
