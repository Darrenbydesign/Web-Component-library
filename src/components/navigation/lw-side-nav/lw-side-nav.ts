import { LitElement, html } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { ifDefined } from 'lit/directives/if-defined.js';

import { makeStyles, sharedStyles, tokenStyles } from '../../../styles/style-utils';
import cssText from './lw-side-nav.css?raw';

@customElement('lw-side-nav')
export class LwSideNav extends LitElement {
  static styles = [tokenStyles, sharedStyles, makeStyles(cssText)];

  @property({ reflect: true }) label = '';

  render() {
    return html`
      <nav aria-label=${ifDefined(this.label || undefined)}>
        <slot name="header"></slot>
        <ul role="list">
          <slot></slot>
        </ul>
        <slot name="footer"></slot>
      </nav>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'lw-side-nav': LwSideNav;
  }
}
