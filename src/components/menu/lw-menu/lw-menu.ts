import { LitElement, html } from 'lit';
import { customElement, property } from 'lit/decorators.js';

import { makeStyles, sharedStyles, tokenStyles } from '../../../styles/style-utils';
import cssText from './lw-menu.css?raw';

export type LwMenuType = 'menu' | 'submenu';

type MenuItem = HTMLElement & {
  isDisabled(): boolean;
  setTabbable(active: boolean): void;
};

@customElement('lw-menu')
export class LwMenu extends LitElement {
  static styles = [tokenStyles, sharedStyles, makeStyles(cssText)];

  @property() label = 'Menu';
  @property({ reflect: true, attribute: 'menu-type' }) menuType: LwMenuType = 'menu';

  private readonly itemObserver = new MutationObserver(() => this.syncItems());

  connectedCallback() {
    super.connectedCallback();
    if (!this.hasAttribute('role')) this.setAttribute('role', 'menu');
    if (!this.hasAttribute('aria-label')) this.setAttribute('aria-label', this.label);
    if (this.menuType === 'submenu' && !this.hasAttribute('popover')) {
      this.setAttribute('popover', 'auto');
    }

    this.itemObserver.observe(this, {
      childList: true, subtree: true, attributes: true, attributeFilter: ['disabled', 'slot']
    });
    if (this.hasUpdated) queueMicrotask(this.syncItems);
    this.addEventListener('beforetoggle', this.handleBeforeToggle as EventListener);
    this.addEventListener('keydown', this.handleKeydown);
    this.addEventListener('lw-menu-request-close', this.handleCloseRequest as EventListener);
  }

  disconnectedCallback() {
    this.itemObserver.disconnect();
    this.removeEventListener('beforetoggle', this.handleBeforeToggle as EventListener);
    this.removeEventListener('keydown', this.handleKeydown);
    this.removeEventListener('lw-menu-request-close', this.handleCloseRequest as EventListener);
    super.disconnectedCallback();
  }

  updated(changedProperties: Map<string, unknown>) {
    if (
      changedProperties.has('label') &&
      this.label &&
      (!this.hasAttribute('aria-label') ||
        this.getAttribute('aria-label') === changedProperties.get('label'))
    ) {
      this.setAttribute('aria-label', this.label);
    }

    if (
      changedProperties.has('menuType') &&
      this.menuType === 'submenu' &&
      !this.hasAttribute('popover')
    ) {
      this.setAttribute('popover', 'auto');
    }
  }

  private get items(): MenuItem[] {
    return Array.from(this.children)
      .filter((child): child is MenuItem => child.localName === 'lw-menu-item')
      .filter((item) => !item.isDisabled());
  }

  private syncItems = () => {
    if (!this.isConnected) return;
    const enabled = this.items;
    const active = enabled.find(item => item.matches(':focus-within')) ?? enabled[0];
    for (const item of this.children) {
      if (item.localName === 'lw-menu-item') (item as MenuItem).setTabbable(item === active);
    }
  };

  private handleBeforeToggle = (event: ToggleEvent) => {
    if (event.target !== this || event.newState !== 'open') return;
    this.syncItems();
    requestAnimationFrame(() => this.items[0]?.focus());
  };

  private handleKeydown = (event: KeyboardEvent) => {
    if (event.target instanceof Element && event.target.closest('lw-menu') !== this) return;

    const items = this.items;
    const currentIndex = items.findIndex((item) => item.contains(document.activeElement));
    let nextIndex = currentIndex;

    if (event.key === 'ArrowDown') nextIndex = currentIndex < 0 ? 0 : (currentIndex + 1) % items.length;
    else if (event.key === 'ArrowUp') {
      nextIndex = currentIndex < 0 ? items.length - 1 : (currentIndex - 1 + items.length) % items.length;
    } else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = items.length - 1;
    else return;

    event.preventDefault();
    items.forEach((item, index) => item.setTabbable(index === nextIndex));
    items[nextIndex]?.focus();
  };

  private handleCloseRequest = (event: CustomEvent<{ all?: boolean }>) => {
    if (event.detail?.all === false) event.stopPropagation();
    if (this.hasAttribute('popover') && this.matches(':popover-open')) this.hidePopover();
  };

  render() {
    return html`
      <slot name="menu-title"></slot>
      <slot @slotchange=${this.syncItems}></slot>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'lw-menu': LwMenu;
  }
}
