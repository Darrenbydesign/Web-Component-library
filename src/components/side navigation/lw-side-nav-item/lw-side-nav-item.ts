import { LitElement, html } from 'lit';
import { customElement, property } from 'lit/decorators.js';

import { makeStyles, sharedStyles, tokenStyles } from '../../../styles/style-utils';
import cssText from './lw-side-nav-item.css?raw';

@customElement('lw-side-nav-item')
export class LwSideNavItem extends LitElement {
  static styles = [tokenStyles, sharedStyles, makeStyles(cssText)];

  @property({ type: Boolean, reflect: true }) collapsible = false;
  @property({ type: Boolean, reflect: true }) expanded = false;
  @property({ attribute: 'supporting-text' }) supportingText = '';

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
            <div class="item-row">
              <slot name="leading-action"></slot>
              <button type="button" aria-expanded=${this.expanded} @click=${this.toggleExpanded}>
                <span class="label"><slot name="label"></slot></span>
                <span class="supporting-text">
                  <slot name="supporting-text">${this.supportingText}</slot>
                </span>
                <span class="indicator" aria-hidden="true"></span>
              </button>
              <slot name="trailing-action"></slot>
            </div>
          `
        : html`
            <div class="item-row">
              <slot name="leading-action"></slot>
              <slot @slotchange=${this.handleSlotChange}></slot>
              <span class="supporting-text">
                <slot name="supporting-text">${this.supportingText}</slot>
              </span>
              <slot name="trailing-action"></slot>
            </div>
          `}
      ${this.collapsible ? html`<slot @slotchange=${this.handleSlotChange}></slot>` : null}
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'lw-side-nav-item': LwSideNavItem;
  }
}
