import { LitElement, html } from 'lit';
import { customElement } from 'lit/decorators.js';

import { makeStyles, sharedStyles, tokenStyles } from '../../styles/style-utils';
import cssText from './lw-card.css?raw';

@customElement('lw-card')
export class LwCard extends LitElement {
  static styles = [tokenStyles, sharedStyles, makeStyles(cssText)];

  render() {
    return html`
      <article>
        <div class="media">
          <slot name="media"></slot>
        </div>
        <div class="body">
          <header>
            <slot name="header"></slot>
          </header>
          <slot></slot>
          <footer>
            <slot name="footer"></slot>
          </footer>
        </div>
      </article>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'lw-card': LwCard;
  }
}
