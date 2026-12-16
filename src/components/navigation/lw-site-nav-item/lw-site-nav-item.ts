import { LitElement, html, type PropertyValues } from 'lit';
import { customElement, property, queryAssignedElements, state } from 'lit/decorators.js';
import { ifDefined } from 'lit/directives/if-defined.js';

import { makeStyles, sharedStyles, tokenStyles } from '../../../styles/style-utils';
import type { LwSiteNavVariant } from '../lw-site-nav/lw-site-nav';
import type { LwSiteNavMenu } from '../lw-site-nav-menu/lw-site-nav-menu';
import cssText from './lw-site-nav-item.css?raw';

@customElement('lw-site-nav-item')
export class LwSiteNavItem extends LitElement {
  static styles = [tokenStyles, sharedStyles, makeStyles(cssText)];

  @property({ type: Boolean, reflect: true }) expanded = false;

  @queryAssignedElements({ slot: 'submenu', selector: 'lw-site-nav-menu', flatten: true })
  private menus!: LwSiteNavMenu[];

  @state() private hasSubmenu = false;

  private compact = false;
  private navVariant: LwSiteNavVariant = 'basic';
  private navAnchor: HTMLElement | null = null;
  private readonly menuId = `lw-site-nav-menu-${LwSiteNavItem.nextId++}`;
  private readonly currentObserver = new MutationObserver(() => this.syncCurrentState());
  private static nextId = 1;

  connectedCallback() {
    super.connectedCallback();
    if (!this.hasAttribute('role')) this.setAttribute('role', 'listitem');

    this.addEventListener('lw-site-nav-menu-toggle', this.handleMenuToggle as EventListener);
    if (this.hasUpdated) {
      this.syncComposition();
      this.syncCurrentState();
    }
    this.currentObserver.observe(this, {
      attributes: true,
      attributeFilter: ['aria-current'],
      childList: true,
      subtree: true
    });
  }

  disconnectedCallback() {
    this.removeEventListener('lw-site-nav-menu-toggle', this.handleMenuToggle as EventListener);
    this.currentObserver.disconnect();
    if (!this.compact) this.expanded = false;
    super.disconnectedCallback();
  }

  firstUpdated() {
    this.syncComposition();
    this.syncCurrentState();
  }

  updated(changedProperties: PropertyValues<this>) {
    if (changedProperties.has('expanded')) this.menu?.setExpanded(this.expanded);
  }

  setNavigationContext(
    compact: boolean,
    variant: LwSiteNavVariant,
    navAnchor: HTMLElement | null,
    nested: boolean
  ) {
    const modeChanged = this.compact !== compact || this.navVariant !== variant;
    this.compact = compact;
    this.navVariant = variant;
    this.navAnchor = navAnchor;
    this.toggleAttribute('data-compact', compact);
    this.toggleAttribute('data-nested', nested);
    this.setAttribute('data-nav-variant', variant);

    if (modeChanged) this.expanded = false;
    this.syncComposition();
    this.syncCurrentState();
  }

  collapse() {
    if (this.expanded) this.expanded = false;
    this.menu?.collapseDescendants();
  }

  private get menu() {
    return this.menus?.[0];
  }

  private syncComposition = () => {
    const menu = this.menu;
    const nextHasSubmenu = Boolean(menu);
    if (this.hasSubmenu !== nextHasSubmenu) {
      queueMicrotask(() => {
        if (this.hasSubmenu !== nextHasSubmenu) this.hasSubmenu = nextHasSubmenu;
      });
    }

    if (!menu) return;
    if (!menu.id) menu.id = this.menuId;
    menu.setNavigationContext(this.compact, this.navVariant, this.navAnchor);
  };

  private syncCurrentState() {
    const hasCurrentDescendant = Boolean(this.querySelector('a[aria-current]'));
    this.toggleAttribute('data-current-parent', this.hasSubmenu && hasCurrentDescendant);

    if (this.compact && this.hasSubmenu && hasCurrentDescendant && !this.expanded) {
      queueMicrotask(() => {
        if (this.compact && this.hasAttribute('data-current-parent')) this.expanded = true;
      });
    }
  }

  private handleTriggerClick = () => {
    const menu = this.menu;
    if (!menu) return;

    const trigger = this.shadowRoot?.querySelector<HTMLButtonElement>('button');
    if (!trigger) return;

    if (this.compact) {
      this.expanded = !this.expanded;
    } else {
      menu.toggle(trigger);
    }
  };

  private handleMenuToggle = (
    event: CustomEvent<{ expanded: boolean; restoreFocus?: boolean }>
  ) => {
    if (event.target !== this.menu) return;
    this.expanded = event.detail.expanded;

    if (!event.detail.expanded && event.detail.restoreFocus) {
      requestAnimationFrame(() => this.shadowRoot?.querySelector<HTMLButtonElement>('button')?.focus());
    }
  };

  render() {
    return html`
      ${this.hasSubmenu
        ? html`
            <button
              part="trigger"
              type="button"
              aria-controls=${ifDefined(this.menu?.id)}
              aria-expanded=${this.expanded}
              @click=${this.handleTriggerClick}
            >
              <span class="label"><slot name="label"></slot></span>
              <span class="indicator" aria-hidden="true"></span>
            </button>
          `
        : html`<slot @slotchange=${this.syncCurrentState}></slot>`}
      <slot name="submenu" @slotchange=${this.syncComposition}></slot>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'lw-site-nav-item': LwSiteNavItem;
  }
}
