import { LitElement, html } from 'lit';
import { customElement, property, query } from 'lit/decorators.js';

import { makeStyles, sharedStyles, tokenStyles } from '../../../styles/style-utils';
import cssText from './lw-tab-item.css?raw';

@customElement('lw-tab-item')
export class LwTabItem extends LitElement {
  static styles = [tokenStyles, sharedStyles, makeStyles(cssText)];

  @property({ reflect: true }) panel = '';
  @property({ type: Boolean, reflect: true }) selected = false;
  @property({ type: Boolean, reflect: true }) disabled = false;

  @query('button') private buttonElement?: HTMLButtonElement;

  updated() {
    this.setAttribute('role', 'tab');
    this.setAttribute('aria-selected', String(this.selected));
    this.setAttribute('tabindex', this.selected ? '0' : '-1');

    if (this.panel) {
      this.setAttribute('aria-controls', this.panel);
    }
  }

  focus(options?: FocusOptions) {
    this.buttonElement?.focus(options);
  }

  render() {
    return html`
      <button type="button" ?disabled=${this.disabled}>
        <slot></slot>
      </button>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'lw-tab-item': LwTabItem;
  }
}
