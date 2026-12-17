import { ManagedAttributes } from '../../../managed-attributes';
import { LitElement, html } from 'lit';
import { customElement, property } from 'lit/decorators.js';

import { makeStyles, sharedStyles, tokenStyles } from '../../../styles/style-utils';
import cssText from './lw-menu-item.css?raw';

@customElement('lw-menu-item')
export class LwMenuItem extends LitElement {
  static styles = [tokenStyles, sharedStyles, makeStyles(cssText)];

  @property({ type: Boolean, reflect: true }) disabled = false;

  private readonly managed = new ManagedAttributes();
  private tabbable = false;

  connectedCallback() {
    super.connectedCallback();
    if (this.hasUpdated) void this.syncComposition();
    this.addEventListener('click', this.handleClick);
    this.addEventListener('keydown', this.handleKeydown);
  }

  disconnectedCallback() {
    this.managed.clear();
    this.tabbable = false;
    this.removeEventListener('click', this.handleClick);
    this.removeEventListener('keydown', this.handleKeydown);
    super.disconnectedCallback();
  }

  firstUpdated() {
    this.syncComposition();
  }

  focus(options?: FocusOptions) {
    if (this.action === this) HTMLElement.prototype.focus.call(this, options);
    else this.action?.focus(options);
  }

  setTabbable(active: boolean) {
    this.tabbable = active;
    this.managed.set(this.action, 'tabindex', active ? '0' : '-1');
  }

  isDisabled() {
    const control = this.controlHost as HTMLElement & { disabled?: boolean };
    return this.disabled || control?.disabled === true || control?.hasAttribute('disabled') === true;
  }

  private get controlHost() {
    const slot = this.shadowRoot?.querySelector<HTMLSlotElement>('slot[name="action"]');
    return slot?.assignedElements({ flatten: true })[0] as HTMLElement | undefined;
  }

  private get hasTextContent() {
    const slot = this.shadowRoot?.querySelector<HTMLSlotElement>('slot:not([name])');
    return slot?.assignedNodes({ flatten: true }).some((node) => Boolean(node.textContent?.trim()));
  }

  private get action(): HTMLElement {
    const host = this.controlHost;
    if (!host) return this;
    return (host as HTMLElement & { controlElement?: HTMLElement | null }).controlElement ?? host;
  }

  private get submenu() {
    return this.querySelector<HTMLElement>(':scope > lw-menu[menu-type="submenu"]');
  }

  private get submenuTrigger() {
    return this.submenu && this.controlHost ? this.controlHost : undefined;
  }

  private syncComposition = async () => {
    const controlHost = this.controlHost;
    const updateComplete = (controlHost as HTMLElement & { updateComplete?: Promise<unknown> } | undefined)?.updateComplete;
    if (updateComplete) await updateComplete;

    if (!this.isConnected || controlHost !== this.controlHost) return;
    this.managed.clear();
    const action = this.action;
    const isSimple = !controlHost && this.hasTextContent;

    this.toggleAttribute('data-simple', isSimple);
    this.managed.set(this, 'role', isSimple ? 'menuitem' : 'none');

    if (controlHost && action !== controlHost) this.managed.set(controlHost, 'role', 'none');
    if (action !== this) this.managed.set(action, 'role', 'menuitem');
    this.setTabbable(this.tabbable && !this.isDisabled());
  };

  private handleClick = (event: Event) => {
    if (this.isDisabled()) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    if (this.submenuTrigger) return;
    this.dispatchEvent(new CustomEvent('lw-menu-request-close', { bubbles: true, composed: true }));
  };

  private handleKeydown = (event: KeyboardEvent) => {
    if (event.key === 'ArrowRight' && this.submenuTrigger) {
      event.preventDefault();
      this.action.click();
    } else if ((event.key === 'Enter' || event.key === ' ') && this.action === this) {
      event.preventDefault();
      this.click();
    } else if (event.key === 'ArrowLeft' && this.parentElement?.closest('lw-menu-item')) {
      event.preventDefault();
      this.dispatchEvent(
        new CustomEvent('lw-menu-request-close', {
          bubbles: true,
          composed: true,
          detail: { all: false }
        })
      );
    }
  };

  render() {
    return html`
      <slot name="leading"></slot>
      <slot @slotchange=${this.syncComposition}></slot>
      <slot name="action" @slotchange=${this.syncComposition}></slot>
      <slot name="supporting-text"></slot>
      <slot name="trailing"></slot>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'lw-menu-item': LwMenuItem;
  }
}
