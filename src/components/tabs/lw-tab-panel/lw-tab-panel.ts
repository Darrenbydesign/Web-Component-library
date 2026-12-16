import { LitElement, html } from 'lit';
import { customElement, property } from 'lit/decorators.js';

import { makeStyles, sharedStyles, tokenStyles } from '../../../styles/style-utils';
import cssText from './lw-tab-panel.css?raw';

@customElement('lw-tab-panel')
export class LwTabPanel extends LitElement {
  static styles = [tokenStyles, sharedStyles, makeStyles(cssText)];

  @property({ reflect: true }) name = '';
  @property({ type: Boolean, reflect: true }) selected = false;

  updated() {
    this.hidden = !this.selected;
    this.setAttribute('role', 'tabpanel');
    if (!this.hasAttribute('tabindex')) this.setAttribute('tabindex', '0');

    if (this.name && !this.id) {
      this.id = this.name;
    }
  }

  render() {
    return html`
      <section>
        <slot></slot>
      </section>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'lw-tab-panel': LwTabPanel;
  }
}
