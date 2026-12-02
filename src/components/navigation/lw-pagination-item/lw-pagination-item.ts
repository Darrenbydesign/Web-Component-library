import { LitElement, html, type PropertyValues } from 'lit';
import { customElement, property } from 'lit/decorators.js';

import { makeStyles, sharedStyles, tokenStyles } from '../../../styles/style-utils';
import cssText from './lw-pagination-item.css?raw';

@customElement('lw-pagination-item')
export class LwPaginationItem extends LitElement {
  static styles = [tokenStyles, sharedStyles, makeStyles(cssText)];

  private managedCurrentElement: HTMLElement | null = null;
  private managedDisabledElement: HTMLElement | null = null;
  private managedDisabledTabIndex: string | null = null;
  private managedDisabledAriaValue: string | null = null;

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
    this.clearManagedState();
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

  private clearManagedState() {
    this.managedCurrentElement?.removeAttribute('aria-current');
    this.managedCurrentElement = null;

    if (this.managedDisabledElement) {
      if (this.managedDisabledAriaValue === null) this.managedDisabledElement.removeAttribute('aria-disabled');
      else this.managedDisabledElement.setAttribute('aria-disabled', this.managedDisabledAriaValue);
      if (this.managedDisabledTabIndex === null) this.managedDisabledElement.removeAttribute('tabindex');
      else this.managedDisabledElement.setAttribute('tabindex', this.managedDisabledTabIndex);
    }
    this.managedDisabledElement = null;
    this.managedDisabledTabIndex = null;
    this.managedDisabledAriaValue = null;
  }

  private syncActionState = () => {
    this.clearManagedState();
    const action = this.actionElement;
    if (!action) return;

    if (this.current && !action.hasAttribute('aria-current')) {
      action.setAttribute('aria-current', 'page');
      this.managedCurrentElement = action;
    }

    if (this.disabled) {
      this.managedDisabledAriaValue = action.getAttribute('aria-disabled');
      this.managedDisabledTabIndex = action.getAttribute('tabindex');
      action.setAttribute('aria-disabled', 'true');
      action.setAttribute('tabindex', '-1');
      this.managedDisabledElement = action;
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
