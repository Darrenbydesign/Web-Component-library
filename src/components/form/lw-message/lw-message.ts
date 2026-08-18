import { LitElement, html } from 'lit';
import { customElement } from 'lit/decorators.js';

import { makeStyles, sharedStyles, tokenStyles } from '../../../styles/style-utils';
import cssText from './lw-message.css?raw';

@customElement('lw-message')
export class LwMessage extends LitElement {
  static styles = [tokenStyles, sharedStyles, makeStyles(cssText)];

  connectedCallback() {
    super.connectedCallback();

    if (!this.hasAttribute('slot')) this.setAttribute('slot', 'message');
  }

  render() {
    return html`<div part="message"><slot></slot></div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'lw-message': LwMessage;
  }
}
