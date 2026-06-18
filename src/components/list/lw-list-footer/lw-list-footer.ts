import { LitElement, html } from 'lit';
import { customElement } from 'lit/decorators.js';

import { makeStyles, sharedStyles, tokenStyles } from '../../../styles/style-utils';
import cssText from './lw-list-footer.css?raw';

@customElement('lw-list-footer')
export class LwListFooter extends LitElement {
  static styles = [tokenStyles, sharedStyles, makeStyles(cssText)];

  connectedCallback() {
    super.connectedCallback();

    if (!this.hasAttribute('slot')) {
      this.setAttribute('slot', 'footer');
    }
  }

  render() {
    return html`
      <footer>
        <slot></slot>
        <div class="actions">
          <slot name="actions"></slot>
        </div>
      </footer>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'lw-list-footer': LwListFooter;
  }
}
