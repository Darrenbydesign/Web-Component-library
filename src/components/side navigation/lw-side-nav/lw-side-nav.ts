import { LitElement, html } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { ifDefined } from 'lit/directives/if-defined.js';

import { makeStyles, sharedStyles, tokenStyles } from '../../../styles/style-utils';
import cssText from './lw-side-nav.css?raw';

export type LwSideNavFooterVariant = 'plain' | 'divided' | 'sticky';
export type LwSideNavSublistVariant = 'indented' | 'compact' | 'grouped';

@customElement('lw-side-nav')
export class LwSideNav extends LitElement {
  static styles = [tokenStyles, sharedStyles, makeStyles(cssText)];

  @property({ reflect: true }) label = '';
  @property({ attribute: 'footer-variant', reflect: true }) footerVariant: LwSideNavFooterVariant = 'plain';
  @property({ attribute: 'sublist-variant', reflect: true }) sublistVariant: LwSideNavSublistVariant = 'indented';

  @state() private hasFooter = false;

  private handleFooterSlotChange = (event: Event) => {
    const slot = event.target as HTMLSlotElement;
    this.hasFooter = slot.assignedNodes({ flatten: true }).some((node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        return Boolean(node.textContent?.trim());
      }

      return node instanceof HTMLElement && !node.hidden;
    });
  };

  render() {
    return html`
      <nav aria-label=${ifDefined(this.label || undefined)}>
        <slot name="header"></slot>
        <ul role="list" data-sublist-variant=${this.sublistVariant}>
          <slot></slot>
        </ul>
        <footer part="footer" data-variant=${this.footerVariant} ?hidden=${!this.hasFooter}>
          <slot name="footer" @slotchange=${this.handleFooterSlotChange}></slot>
        </footer>
      </nav>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'lw-side-nav': LwSideNav;
  }
}
