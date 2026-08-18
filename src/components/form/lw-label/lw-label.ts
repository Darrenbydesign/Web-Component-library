import { LitElement, html } from 'lit';
import { customElement, property } from 'lit/decorators.js';

import { makeStyles, sharedStyles, tokenStyles } from '../../../styles/style-utils';
import cssText from './lw-label.css?raw';

@customElement('lw-label')
export class LwLabel extends LitElement {
  static styles = [tokenStyles, sharedStyles, makeStyles(cssText)];

  @property({ attribute: 'for', reflect: true }) htmlFor = '';

  connectedCallback() {
    super.connectedCallback();

    if (!this.hasAttribute('slot')) this.setAttribute('slot', 'label');
  }

  private handleClick = () => {
    if (!this.htmlFor) return;

    const root = this.getRootNode();
    const control = root instanceof Document || root instanceof ShadowRoot
      ? root.getElementById(this.htmlFor)
      : null;
    control?.focus();
  };

  render() {
    return html`<label part="label" @click=${this.handleClick}><slot></slot></label>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'lw-label': LwLabel;
  }
}
