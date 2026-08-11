import { LitElement, html } from 'lit';
import { customElement, property } from 'lit/decorators.js';

import { makeStyles, sharedStyles, tokenStyles } from '../../../styles/style-utils';
import cssText from './lw-button-group.css?raw';

export type LwButtonGroupGap = 'none' | 'small' | 'medium' | 'large';

@customElement('lw-button-group')
export class LwButtonGroup extends LitElement {
  static styles = [tokenStyles, sharedStyles, makeStyles(cssText)];

  @property({ reflect: true }) gap: LwButtonGroupGap = 'medium';

  connectedCallback() {
    super.connectedCallback();

    if (!this.hasAttribute('role')) {
      this.setAttribute('role', 'group');
    }
  }

  render() {
    return html`<slot></slot>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'lw-button-group': LwButtonGroup;
  }
}
