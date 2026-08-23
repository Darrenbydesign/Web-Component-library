import { LitElement, html, type PropertyValues } from 'lit';
import { customElement, property } from 'lit/decorators.js';

import { makeStyles, sharedStyles, tokenStyles } from '../../../styles/style-utils';
import cssText from './lw-breadcrumb-item.css?raw';

@customElement('lw-breadcrumb-item')
export class LwBreadcrumbItem extends LitElement {
  static styles = [tokenStyles, sharedStyles, makeStyles(cssText)];

  private managedCurrentElement: Element | null = null;

  @property({ type: Boolean, reflect: true }) current = false;

  connectedCallback() {
    super.connectedCallback();
    if (!this.hasAttribute('role')) this.setAttribute('role', 'listitem');
  }

  disconnectedCallback() {
    this.clearManagedCurrent();
    super.disconnectedCallback();
  }

  protected updated(changedProperties: PropertyValues<this>) {
    if (changedProperties.has('current')) this.syncCurrent();
  }

  private clearManagedCurrent() {
    this.managedCurrentElement?.removeAttribute('aria-current');
    this.managedCurrentElement = null;
  }

  private syncCurrent() {
    this.clearManagedCurrent();
    if (!this.current) return;

    const target = Array.from(this.children).find(
      (child): child is HTMLElement => child instanceof HTMLElement && !child.hasAttribute('slot')
    );

    if (target && !target.hasAttribute('aria-current')) {
      target.setAttribute('aria-current', 'page');
      this.managedCurrentElement = target;
    }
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
