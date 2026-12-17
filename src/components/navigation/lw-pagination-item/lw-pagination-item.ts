import { LitElement, html, type PropertyValues } from 'lit';
import { customElement, property } from 'lit/decorators.js';

import { ManagedAttributes } from '../../../managed-attributes';
import { makeStyles, sharedStyles, tokenStyles } from '../../../styles/style-utils';
import cssText from './lw-pagination-item.css?raw';

@customElement('lw-pagination-item')
export class LwPaginationItem extends LitElement {
  static styles = [tokenStyles, sharedStyles, makeStyles(cssText)];

  private readonly managed = new ManagedAttributes();

  @property({ type: Boolean, reflect: true }) current = false;
  @property({ type: Boolean, reflect: true }) disabled = false;
  @property({ type: Boolean, reflect: true }) optional = false;

  connectedCallback() {
    super.connectedCallback();
    if (!this.hasAttribute('role')) this.setAttribute('role', 'listitem');
    this.addEventListener('click', this.handleClick, true);
    this.syncActionState();
  }

  disconnectedCallback() {
    this.removeEventListener('click', this.handleClick, true);
    this.managed.clear();
    super.disconnectedCallback();
  }

  protected updated(changedProperties: PropertyValues<this>) {
    if (changedProperties.has('current') || changedProperties.has('disabled')) this.syncActionState();
  }

  private get actionElement() {
    return Array.from(this.children).find(
      (child): child is HTMLElement => child instanceof HTMLAnchorElement || child instanceof HTMLButtonElement
    ) ?? null;
  }

  private syncActionState = () => {
    this.managed.clear();
    const action = this.actionElement;
    if (!this.isConnected || !action) return;

    if (this.current) this.managed.setDefault(action, 'aria-current', 'page');
    if (this.disabled) {
      this.managed.set(action, 'aria-disabled', 'true');
      this.managed.set(action, 'tabindex', '-1');
    }
  };

  private handleClick = (event: Event) => {
    if (!this.disabled) return;
    const action = this.actionElement;
    if (!action || !event.composedPath().includes(action)) return;
    event.preventDefault();
    event.stopImmediatePropagation();
  };

  render() {
    return html`<slot @slotchange=${this.syncActionState}></slot>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'lw-pagination-item': LwPaginationItem;
  }
}
