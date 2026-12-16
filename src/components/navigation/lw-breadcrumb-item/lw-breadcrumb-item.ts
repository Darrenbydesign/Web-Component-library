import { LitElement, html, type PropertyValues } from 'lit';
import { customElement, property } from 'lit/decorators.js';

import { ManagedAttributes } from '../../../managed-attributes';
import { makeStyles, sharedStyles, tokenStyles } from '../../../styles/style-utils';
import cssText from './lw-breadcrumb-item.css?raw';

@customElement('lw-breadcrumb-item')
export class LwBreadcrumbItem extends LitElement {
  static styles = [tokenStyles, sharedStyles, makeStyles(cssText)];

  private readonly managed = new ManagedAttributes();

  @property({ type: Boolean, reflect: true }) current = false;

  connectedCallback() {
    super.connectedCallback();
    this.syncCurrent();
    if (!this.hasAttribute('role')) this.setAttribute('role', 'listitem');
  }

  disconnectedCallback() {
    this.managed.clear();
    super.disconnectedCallback();
  }

  protected updated(changedProperties: PropertyValues<this>) {
    if (changedProperties.has('current')) this.syncCurrent();
  }

  private syncCurrent() {
    this.managed.clear();
    if (!this.isConnected || !this.current) return;

    const target = Array.from(this.children).find(
      (child): child is HTMLElement => child instanceof HTMLElement && !child.hasAttribute('slot')
    );

    if (target) this.managed.setDefault(target, 'aria-current', 'page');
  }

  private handleSlotChange = () => this.syncCurrent();

  render() {
    return html`<slot @slotchange=${this.handleSlotChange}></slot>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'lw-breadcrumb-item': LwBreadcrumbItem;
  }
}
