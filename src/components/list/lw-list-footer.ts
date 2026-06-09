import { LitElement, html } from 'lit';
import { customElement, property } from 'lit/decorators.js';

import { makeStyles, sharedStyles, tokenStyles } from '../../styles/style-utils';
import cssText from './lw-list-footer.css?raw';

@customElement('lw-list-footer')
export class LwListFooter extends LitElement {
  static styles = [tokenStyles, sharedStyles, makeStyles(cssText)];

  @property({ reflect: true }) text = '';
  @property({ reflect: true }) meta = '';

  render() {
    return html`
      <div class="footer">
        <slot>${this.text}</slot>
        ${this.meta ? html`<span>${this.meta}</span>` : null}
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'lw-list-footer': LwListFooter;
  }
}
