import { LitElement, html, type PropertyValues } from 'lit';
import { customElement, property, query, state } from 'lit/decorators.js';
import { ifDefined } from 'lit/directives/if-defined.js';

import { makeStyles, sharedStyles, tokenStyles } from '../../../styles/style-utils';
import type { LwSiteNavItem } from '../lw-site-nav-item/lw-site-nav-item';
import cssText from './lw-site-nav.css?raw';

export type LwSiteNavVariant = 'basic' | 'extended' | 'mega';
export type LwSiteNavPosition = 'sticky' | 'static';

type PopoverElement = HTMLElement & {
  hidePopover?: () => void;
  showPopover?: (options?: { source?: HTMLElement }) => void;
};

@customElement('lw-site-nav')
export class LwSiteNav extends LitElement {
  static styles = [tokenStyles, sharedStyles, makeStyles(cssText)];

  @property({ reflect: true }) variant: LwSiteNavVariant = 'basic';
  @property() label = 'Primary navigation';
  @property({ reflect: true }) position: LwSiteNavPosition = 'sticky';
  @property({ type: Boolean, reflect: true }) open = false;
  @property({ attribute: 'open-label' }) openLabel = 'Open navigation';
  @property({ attribute: 'close-label' }) closeLabel = 'Close navigation';

  @query('.navigation-panel') private panel?: PopoverElement;
  @query('.navigation-toggle') private toggleButton?: HTMLButtonElement;
  @query('.navigation-close') private closeButton?: HTMLButtonElement;
  @query('nav') private navigationElement?: HTMLElement;
  @query('slot:not([name])') private itemSlot?: HTMLSlotElement;

  @state() private compact = false;

  private resizeObserver?: ResizeObserver;
  private panelOpen = false;
  private restoreFocusOnClose = false;
  private readonly panelId = `lw-site-nav-panel-${LwSiteNav.nextId++}`;
  private static nextId = 1;

  connectedCallback() {
    super.connectedCallback();
    if (this.hasUpdated) this.observeSize();
    this.addEventListener('lw-site-nav-request-close', this.handleCloseRequest as EventListener);
    this.addEventListener('click', this.handleComposedClick);
  }

  disconnectedCallback() {
    this.resizeObserver?.disconnect();
    this.restoreFocusOnClose = false;
    this.panelOpen = false;
    this.open = false;
    this.removeEventListener('lw-site-nav-request-close', this.handleCloseRequest as EventListener);
    this.removeEventListener('click', this.handleComposedClick);
    super.disconnectedCallback();
  }

  firstUpdated() {
    this.observeSize();
  }

  private observeSize() {
    if ('ResizeObserver' in globalThis) {
      this.resizeObserver ??= new ResizeObserver((entries) => {
        const width = entries.at(-1)?.contentRect.width ?? 0;
        if (width > 0) {
          queueMicrotask(() => this.applyCompactMode(width <= this.compactThreshold));
        }
      });
      this.resizeObserver.observe(this);
    }

    const width = this.getBoundingClientRect().width;
    if (width > 0) {
      queueMicrotask(() => this.applyCompactMode(width <= this.compactThreshold));
    }
    this.syncItems();
  }

  updated(changedProperties: PropertyValues<this>) {
    if (changedProperties.has('variant')) this.syncItems();
    if (changedProperties.has('open')) this.syncPanelToOpenProperty();
  }

  get isCompact() {
    return this.compact;
  }

  show() {
    if (!this.compact || !this.panel || this.panelOpen) return;

    if (typeof this.panel.showPopover === 'function') {
      this.panel.showPopover({ source: this.toggleButton });
    } else {
      this.panelOpen = true;
      this.commitOpenState(true);
    }
  }

  hide() {
    this.closeDrawer(true);
  }

  toggle() {
    if (!this.compact) return;
    if (this.panelOpen || this.open) this.hide();
    else this.show();
  }

  private get compactThreshold() {
    const rootFontSize = Number.parseFloat(getComputedStyle(document.documentElement).fontSize);
    return 48 * (Number.isFinite(rootFontSize) ? rootFontSize : 16);
  }

  private applyCompactMode(nextCompact: boolean) {
    if (!this.isConnected || nextCompact === this.compact) return;

    if (this.compact && !nextCompact) {
      this.closeDrawer(false);
    }

    this.compact = nextCompact;
    this.toggleAttribute('data-compact', nextCompact);

    if (!nextCompact && this.open) this.commitOpenState(false);

    void this.updateComplete.then(() => {
      this.syncItems();
      if (nextCompact && this.open) this.show();
    });
  }

  private syncItems = () => {
    const anchor = this.navigationElement ?? null;
    const items = (this.itemSlot?.assignedElements({ flatten: true }) ?? []).filter(
      (element): element is LwSiteNavItem => element.localName === 'lw-site-nav-item'
    );

    for (const item of items) {
      item.setNavigationContext(this.compact, this.variant, anchor, false);
    }
  };

  private syncPanelToOpenProperty() {
    if (!this.compact) {
      if (this.open) this.open = false;
      return;
    }

    if (this.open && !this.panelOpen) this.show();
    else if (!this.open && this.panelOpen) this.closeDrawer(false);
  }

  private commitOpenState(nextOpen: boolean) {
    if (this.open === nextOpen) return;
    this.open = nextOpen;
    this.dispatchEvent(
      new CustomEvent('lw-site-nav-open-change', {
        bubbles: true,
        composed: true,
        detail: { open: nextOpen }
      })
    );
  }

  private closeDrawer(restoreFocus: boolean) {
    if (!this.compact && !this.open) return;

    this.restoreFocusOnClose = restoreFocus;
    this.closeCompactSubmenus();

    if (this.panelOpen && typeof this.panel?.hidePopover === 'function') {
      this.panel.hidePopover();
    } else {
      this.panelOpen = false;
      this.commitOpenState(false);
      if (restoreFocus) this.toggleButton?.focus();
    }
  }

  private closeCompactSubmenus() {
    const items = (this.itemSlot?.assignedElements({ flatten: true }) ?? []).filter(
      (element): element is LwSiteNavItem => element.localName === 'lw-site-nav-item'
    );
    for (const item of items) item.collapse();
  }

  private handleToggleClick = () => {
    this.restoreFocusOnClose = this.open;
    this.toggle();
  };

  private handleCloseClick = () => {
    this.restoreFocusOnClose = true;
    this.hide();
  };

  private handlePanelBeforeToggle = (event: ToggleEvent) => {
    if (event.target !== this.panel || event.newState !== 'open') return;
    this.restoreFocusOnClose = false;
  };

  private handlePanelToggle = (event: ToggleEvent) => {
    if (event.target !== this.panel) return;

    const nextOpen = event.newState === 'open';
    this.panelOpen = nextOpen;
    this.commitOpenState(nextOpen);

    if (nextOpen) {
      requestAnimationFrame(() => this.closeButton?.focus());
    } else if (this.restoreFocusOnClose) {
      this.restoreFocusOnClose = false;
      this.toggleButton?.focus();
    }
  };

  private handlePanelKeydown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') this.restoreFocusOnClose = true;
  };

  private handleCloseRequest = () => {
    if (this.compact) this.closeDrawer(false);
  };

  private handleComposedClick = (event: Event) => {
    if (!this.compact) return;
    const activatedLink = event
      .composedPath()
      .some((target) => target instanceof HTMLAnchorElement && Boolean(target.href));
    if (activatedLink) this.closeDrawer(false);
  };

  render() {
    return html`
      <nav aria-label=${ifDefined(this.label || undefined)}>
        <div class="navigation-bar" part="bar">
          <span class="logo" part="logo"><slot name="logo"></slot></span>
          <span class="title" part="title"><slot name="title"></slot></span>
          <span class="secondary" part="secondary"><slot name="secondary"></slot></span>
          <button
            class="navigation-toggle"
            part="toggle"
            type="button"
            aria-controls=${this.panelId}
            aria-expanded=${this.open}
            aria-label=${this.openLabel}
            @click=${this.handleToggleClick}
          >
            <span class="toggle-icon" aria-hidden="true"></span>
          </button>
        </div>

        <div
          id=${this.panelId}
          class="navigation-panel"
          part=${this.compact ? 'navigation drawer' : 'navigation'}
          popover=${ifDefined(this.compact ? 'auto' : undefined)}
          @beforetoggle=${this.handlePanelBeforeToggle}
          @toggle=${this.handlePanelToggle}
          @keydown=${this.handlePanelKeydown}
        >
          <button
            class="navigation-close"
            part="close-button"
            type="button"
            aria-label=${this.closeLabel}
            @click=${this.handleCloseClick}
          >
            <span aria-hidden="true">×</span>
          </button>
          <ul role="list">
            <slot @slotchange=${this.syncItems}></slot>
          </ul>
        </div>
      </nav>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'lw-site-nav': LwSiteNav;
  }
}
