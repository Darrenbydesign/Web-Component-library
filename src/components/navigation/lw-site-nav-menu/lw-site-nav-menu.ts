import { LitElement, html } from 'lit';
import { customElement, state } from 'lit/decorators.js';

import { makeStyles, sharedStyles, tokenStyles } from '../../../styles/style-utils';
import type { LwSiteNavColumn } from '../lw-site-nav-column/lw-site-nav-column';
import type { LwSiteNavItem } from '../lw-site-nav-item/lw-site-nav-item';
import type { LwSiteNavVariant } from '../lw-site-nav/lw-site-nav';
import cssText from './lw-site-nav-menu.css?raw';

type PopoverHost = HTMLElement & {
  hidePopover?: () => void;
  showPopover?: (options?: { source?: HTMLElement }) => void;
  togglePopover?: (options?: { source?: HTMLElement }) => boolean;
};

@customElement('lw-site-nav-menu')
export class LwSiteNavMenu extends LitElement {
  static styles = [tokenStyles, sharedStyles, makeStyles(cssText)];

  @state() private presentation: LwSiteNavVariant = 'basic';

  private compact = false;
  private invoker: HTMLElement | null = null;
  private positioningAnchor: HTMLElement | null = null;
  private navAnchor: HTMLElement | null = null;
  private popoverOpen = false;
  private restoreFocusOnClose = false;
  private readonly anchorName = `--lw-site-nav-anchor-${LwSiteNavMenu.nextId++}`;
  private static nextId = 1;

  connectedCallback() {
    super.connectedCallback();
    this.addEventListener('beforetoggle', this.handleBeforeToggle as EventListener);
    this.addEventListener('toggle', this.handleToggle as EventListener);
    this.addEventListener('keydown', this.handleKeydown);
    this.addEventListener('click', this.handleClick);
  }

  disconnectedCallback() {
    this.cleanupAnchor();
    this.popoverOpen = false;
    this.restoreFocusOnClose = false;
    this.invoker = null;
    this.removeEventListener('beforetoggle', this.handleBeforeToggle as EventListener);
    this.removeEventListener('toggle', this.handleToggle as EventListener);
    this.removeEventListener('keydown', this.handleKeydown);
    this.removeEventListener('click', this.handleClick);
    super.disconnectedCallback();
  }

  setNavigationContext(
    compact: boolean,
    presentation: LwSiteNavVariant,
    navAnchor: HTMLElement | null
  ) {
    const modeChanged = this.compact !== compact || this.presentation !== presentation;

    if (modeChanged && this.popoverOpen) this.hide(false);

    this.compact = compact;
    this.presentation = presentation;
    this.navAnchor = navAnchor;
    this.toggleAttribute('data-compact', compact);
    this.setAttribute('data-presentation', presentation);
    if (modeChanged) this.removeAttribute('expanded');

    if (compact) {
      this.removeAttribute('popover');
      this.cleanupAnchor();
    } else if (!this.hasAttribute('popover')) {
      this.setAttribute('popover', 'auto');
    }

    this.syncItems();
  }

  setExpanded(expanded: boolean) {
    if (this.compact) {
      this.toggleAttribute('expanded', expanded);
      return;
    }

    if (expanded && !this.popoverOpen && this.invoker) this.show(this.invoker);
    else if (!expanded && this.popoverOpen) this.hide(false);
  }

  toggle(invoker: HTMLElement) {
    this.invoker = invoker;
    this.preparePosition();

    const host = this as PopoverHost;
    if (typeof host.togglePopover === 'function') {
      host.togglePopover({ source: invoker });
    }
  }

  hide(restoreFocus = false) {
    this.restoreFocusOnClose = restoreFocus;
    const host = this as PopoverHost;
    if (this.popoverOpen && typeof host.hidePopover === 'function') host.hidePopover();
  }

  collapseDescendants() {
    this.toggleAttribute('expanded', false);
    for (const item of this.querySelectorAll<LwSiteNavItem>('lw-site-nav-item')) item.collapse();
  }

  private show(invoker: HTMLElement) {
    this.invoker = invoker;
    this.preparePosition();
    const host = this as PopoverHost;
    if (typeof host.showPopover === 'function') host.showPopover({ source: invoker });
  }

  private preparePosition() {
    this.cleanupAnchor();

    if (this.presentation === 'mega') {
      const rect = this.navAnchor?.getBoundingClientRect();
      if (rect) this.style.setProperty('--lw-site-nav-menu-block-start', `${rect.bottom}px`);
      return;
    }

    if (this.invoker) {
      const root = this.invoker.getRootNode();
      this.positioningAnchor =
        root instanceof ShadowRoot && root.host instanceof HTMLElement ? root.host : this.invoker;
      this.positioningAnchor.style.setProperty('anchor-name', this.anchorName);
      this.style.setProperty('position-anchor', this.anchorName);
    }
  }

  private cleanupAnchor() {
    if (this.positioningAnchor?.style.getPropertyValue('anchor-name') === this.anchorName) {
      this.positioningAnchor.style.removeProperty('anchor-name');
    }
    this.positioningAnchor = null;
    if (this.style.getPropertyValue('position-anchor') === this.anchorName) {
      this.style.removeProperty('position-anchor');
    }
  }

  private syncItems = () => {
    const items = Array.from(
      this.querySelectorAll<LwSiteNavItem>(':scope > lw-site-nav-item')
    );
    for (const item of items) {
      item.setNavigationContext(this.compact, this.presentation, this.navAnchor, true);
    }

    const columns = Array.from(
      this.querySelectorAll<LwSiteNavColumn>(':scope > lw-site-nav-column')
    );
    for (const column of columns) {
      column.setNavigationContext(this.compact, this.presentation, this.navAnchor);
    }
  };

  private dispatchToggle(expanded: boolean, restoreFocus = false) {
    this.dispatchEvent(
      new CustomEvent('lw-site-nav-menu-toggle', {
        bubbles: true,
        composed: true,
        detail: { expanded, restoreFocus }
      })
    );
  }

  private handleBeforeToggle = (event: ToggleEvent) => {
    if (event.target !== this) return;
    if (event.newState === 'open') {
      this.restoreFocusOnClose = false;
      this.preparePosition();
    }
  };

  private handleToggle = (event: ToggleEvent) => {
    if (event.target !== this) return;
    const expanded = event.newState === 'open';
    this.popoverOpen = expanded;
    this.dispatchToggle(expanded, !expanded && this.restoreFocusOnClose);
    if (!expanded) this.restoreFocusOnClose = false;
  };

  private handleKeydown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') this.restoreFocusOnClose = true;
  };

  private handleClick = (event: Event) => {
    const activatedLink = event
      .composedPath()
      .some((target) => target instanceof HTMLAnchorElement && Boolean(target.href));
    if (!activatedLink) return;

    if (!this.compact) this.hide(false);
    this.dispatchEvent(
      new CustomEvent('lw-site-nav-request-close', { bubbles: true, composed: true })
    );
  };

  render() {
    return html`
      <div class="reveal">
        ${this.presentation === 'mega'
          ? html`
              <div class="columns" part="columns">
                <slot @slotchange=${this.syncItems}></slot>
              </div>
            `
          : html`
              <ul part="list" role="list">
                <slot @slotchange=${this.syncItems}></slot>
              </ul>
            `}
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'lw-site-nav-menu': LwSiteNavMenu;
  }
}
