import { LitElement, html } from 'lit';
import { customElement, property } from 'lit/decorators.js';

import { makeStyles, sharedStyles, tokenStyles } from '../../../styles/style-utils';
import cssText from './lw-label.css?raw';

interface LwLabelControl extends HTMLElement {
  activateFromLabel?: () => void;
}

@customElement('lw-label')
export class LwLabel extends LitElement {
  static styles = [tokenStyles, sharedStyles, makeStyles(cssText)];

  @property({ attribute: 'for', reflect: true }) htmlFor = '';

  connectedCallback() {
    super.connectedCallback();

    if (!this.hasAttribute('slot')) this.setAttribute('slot', 'label');
    this.addEventListener('click', this.handleClick);
  }

  disconnectedCallback() {
    this.removeEventListener('click', this.handleClick);
    super.disconnectedCallback();
  }

  private handleClick = (event: MouseEvent) => {
    if (!this.htmlFor) return;
    event.preventDefault();

    const root = this.getRootNode();
    const control = root instanceof Document || root instanceof ShadowRoot
      ? root.getElementById(this.htmlFor) as LwLabelControl | null
      : null;

    if (control?.activateFromLabel) control.activateFromLabel();
    else control?.focus();
  };

  render() {
    return html`<label part="label"><slot></slot></label>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'lw-label': LwLabel;
  }
}
