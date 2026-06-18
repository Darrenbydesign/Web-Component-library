import { LitElement, html } from 'lit';
import { customElement, property } from 'lit/decorators.js';

import { makeStyles, sharedStyles, tokenStyles } from '../../../styles/style-utils';
import cssText from './lw-tab-item.css?raw';

@customElement('lw-tab-item')
export class LwTabItem extends LitElement {
  static styles = [tokenStyles, sharedStyles, makeStyles(cssText)];

  @property({ reflect: true }) panel = '';
  @property({ type: Boolean, reflect: true }) selected = false;
  @property({ type: Boolean, reflect: true }) disabled = false;

  updated() {
    this.setAttribute('role', 'tab');
    this.setAttribute('aria-selected', String(this.selected));
    this.setAttribute('aria-disabled', String(this.disabled));
    this.setAttribute('tabindex', this.selected && !this.disabled ? '0' : '-1');

    if (this.panel) {
      this.setAttribute('aria-controls', this.panel);
    }
  }

  render() {
    return html`<span part="label"><slot></slot></span>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'lw-tab-item': LwTabItem;
  }
}
