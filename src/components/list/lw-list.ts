import { LitElement, html } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { ifDefined } from 'lit/directives/if-defined.js';

import { makeStyles, sharedStyles, tokenStyles } from '../../styles/style-utils';
import cssText from './lw-list.css?raw';

@customElement('lw-list')
export class LwList extends LitElement {
  static styles = [tokenStyles, sharedStyles, makeStyles(cssText)];

  @property({ reflect: true }) label = '';

  render() {
    return html`
      <div role="list" aria-label=${ifDefined(this.label || undefined)}>
        <slot></slot>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'lw-list': LwList;
  }
}
