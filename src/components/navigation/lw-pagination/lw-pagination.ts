import { LitElement, html } from 'lit';
import { customElement, property } from 'lit/decorators.js';

import { makeStyles, sharedStyles, tokenStyles } from '../../../styles/style-utils';
import cssText from './lw-pagination.css?raw';

@customElement('lw-pagination')
export class LwPagination extends LitElement {
  static styles = [tokenStyles, sharedStyles, makeStyles(cssText)];

  @property({ reflect: true }) label = 'Pagination';

  render() {
    return html`
      <nav aria-label=${this.label}>
        <ol><slot></slot></ol>
      </nav>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'lw-pagination': LwPagination;
  }
}
