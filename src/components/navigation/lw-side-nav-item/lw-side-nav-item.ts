import { LitElement, html } from 'lit';
import { customElement, property } from 'lit/decorators.js';

import { makeStyles, sharedStyles, tokenStyles } from '../../../styles/style-utils';
import cssText from './lw-side-nav-item.css?raw';

@customElement('lw-side-nav-item')
export class LwSideNavItem extends LitElement {
  static styles = [tokenStyles, sharedStyles, makeStyles(cssText)];

  @property({ type: Boolean, reflect: true }) collapsible = false;
  @property({ type: Boolean, reflect: true }) expanded = false;

  private readonly currentObserver = new MutationObserver(() => this.syncComposition());

  connectedCallback() {
    super.connectedCallback();

    if (!this.hasAttribute('role')) {
      this.setAttribute('role', 'listitem');
    }

    this.currentObserver.observe(this, {
      attributes: true,
      attributeFilter: ['aria-current'],
      childList: true,
      subtree: true
    });
  }

  disconnectedCallback() {
    this.currentObserver.disconnect();
    super.disconnectedCallback();
  }

  private syncComposition() {
    const nestedLists = Array.from(this.children).filter(
      (child): child is HTMLUListElement | HTMLOListElement =>
        child instanceof HTMLUListElement || child instanceof HTMLOListElement
    );

    for (const child of nestedLists) {
      if ((child instanceof HTMLUListElement || child instanceof HTMLOListElement) && !child.hasAttribute('role')) {
        child.setAttribute('role', 'list');
      }
    }

    const hasCurrentDescendant = nestedLists.some((list) => Boolean(list.querySelector('a[aria-current]')));
    this.toggleAttribute('data-current-parent', hasCurrentDescendant);

    if (this.collapsible && hasCurrentDescendant && !this.expanded) {
      queueMicrotask(() => {
        if (this.collapsible && this.hasAttribute('data-current-parent') && !this.expanded) {
          this.expanded = true;
        }
      });
    }
  }

  private handleSlotChange = () => {
    this.syncComposition();
  };

  private toggleExpanded = () => {
    this.expanded = !this.expanded;
  };

  render() {
    return html`
      ${this.collapsible
        ? html`
            <button type="button" aria-expanded=${this.expanded} @click=${this.toggleExpanded}>
              <slot name="label"></slot>
              <span class="indicator" aria-hidden="true"></span>
            </button>
          `
        : null}
      <slot @slotchange=${this.handleSlotChange}></slot>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'lw-side-nav-item': LwSideNavItem;
  }
}
