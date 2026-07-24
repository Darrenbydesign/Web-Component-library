import { LitElement, html } from 'lit';
import { customElement, queryAssignedElements } from 'lit/decorators.js';

import { makeStyles, sharedStyles, tokenStyles } from '../../../styles/style-utils';
import type { LwSiteNavItem } from '../lw-site-nav-item/lw-site-nav-item';
import type { LwSiteNavVariant } from '../lw-site-nav/lw-site-nav';
import cssText from './lw-site-nav-column.css?raw';

@customElement('lw-site-nav-column')
export class LwSiteNavColumn extends LitElement {
  static styles = [tokenStyles, sharedStyles, makeStyles(cssText)];

  @queryAssignedElements({ selector: 'lw-site-nav-item', flatten: true })
  private items!: LwSiteNavItem[];

  private compact = false;
  private presentation: LwSiteNavVariant = 'mega';
  private navAnchor: HTMLElement | null = null;

  setNavigationContext(
    compact: boolean,
    presentation: LwSiteNavVariant,
    navAnchor: HTMLElement | null
  ) {
    this.compact = compact;
    this.presentation = presentation;
    this.navAnchor = navAnchor;
    this.syncItems();
  }

  private syncItems = () => {
    for (const item of this.items ?? []) {
      item.setNavigationContext(this.compact, this.presentation, this.navAnchor, true);
    }
  };

  render() {
    return html`
      <section part="column">
        <div class="heading" part="heading"><slot name="heading"></slot></div>
        <ul role="list">
          <slot @slotchange=${this.syncItems}></slot>
        </ul>
      </section>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'lw-site-nav-column': LwSiteNavColumn;
  }
}
