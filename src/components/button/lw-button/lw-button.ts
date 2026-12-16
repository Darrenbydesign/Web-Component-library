import { LitElement, html, type PropertyValues } from 'lit';
import { customElement, property, query } from 'lit/decorators.js';
import { ifDefined } from 'lit/directives/if-defined.js';

import { makeStyles, sharedStyles, tokenStyles } from '../../../styles/style-utils';
import cssText from './lw-button.css?raw';

export type LwButtonType = 'button' | 'submit' | 'reset';
export type LwButtonVariant = 'filled' | 'outline' | 'text' | 'basic';
export type LwButtonPopoverTargetAction = 'toggle' | 'show' | 'hide';

@customElement('lw-button')
export class LwButton extends LitElement {
  static styles = [tokenStyles, sharedStyles, makeStyles(cssText)];

  @property({ reflect: true }) type: LwButtonType = 'button';
  @property({ reflect: true }) name = '';
  @property({ reflect: true }) value = '';
  @property({ type: Boolean, reflect: true }) disabled = false;
  @property({ type: Boolean, reflect: true, attribute: 'icon-only' }) iconOnly = false;
  @property({ type: Boolean, reflect: true }) toggle = false;
  @property({ type: Boolean, reflect: true }) pressed = false;
  @property({ reflect: true }) variant: LwButtonVariant = 'basic';
  @property({ reflect: true, attribute: 'popovertarget' }) popoverTarget = '';
  @property({ reflect: true, attribute: 'popovertargetaction' })
  popoverTargetAction: LwButtonPopoverTargetAction = 'toggle';
  @property({ type: Boolean, reflect: true, attribute: 'lw-menu-action' }) menuAction = false;

  @query('button') private buttonElement?: HTMLButtonElement;

  private popoverElement: HTMLElement | null = null;

  get controlElement() {
    return this.buttonElement ?? null;
  }

  connectedCallback() {
    super.connectedCallback();
    if (this.hasUpdated) this.syncPopoverTarget();
  }

  disconnectedCallback() {
    this.unwirePopoverTarget();
    super.disconnectedCallback();
  }

  firstUpdated() {
    this.syncPopoverTarget();
  }

  updated(changedProperties: PropertyValues<this>) {
    if (changedProperties.has('popoverTarget')) this.syncPopoverTarget();
  }

  focus(options?: FocusOptions) {
    this.buttonElement?.focus(options);
  }

  private unwirePopoverTarget() {
    this.popoverElement?.removeEventListener('toggle', this.handlePopoverToggle as EventListener);
    this.popoverElement = null;
  }

  private findPopoverTarget() {
    if (!this.popoverTarget) return null;
    const root = this.getRootNode();
    if (!(root instanceof Document || root instanceof ShadowRoot)) return null;
    return root.getElementById(this.popoverTarget);
  }

  private syncPopoverTarget = () => {
    const nextTarget = this.findPopoverTarget();
    if (nextTarget !== this.popoverElement) {
      this.unwirePopoverTarget();
      this.popoverElement = nextTarget;
      this.popoverElement?.addEventListener('toggle', this.handlePopoverToggle as EventListener);
    }

    if (!this.buttonElement) return;
    if (!this.popoverTarget) {
      this.buttonElement.removeAttribute('aria-controls');
      this.buttonElement.removeAttribute('aria-expanded');
      this.buttonElement.removeAttribute('aria-haspopup');
      return;
    }

    this.buttonElement.setAttribute('aria-controls', this.popoverTarget);
    this.buttonElement.setAttribute('aria-haspopup', 'menu');
    const expanded = nextTarget && typeof nextTarget.showPopover === 'function'
      && nextTarget.matches(':popover-open');
    this.buttonElement.setAttribute('aria-expanded', String(Boolean(expanded)));
  };

  private handlePopoverToggle = (event: ToggleEvent) => {
    this.buttonElement?.setAttribute('aria-expanded', String(event.newState === 'open'));
  };

  private handleClick = () => {
    if (this.disabled) return;

    if (this.toggle) {
      this.pressed = !this.pressed;
    }

    if (this.popoverTarget) {
      this.syncPopoverTarget();
      if (this.popoverElement) {
        const popoverSource = this.menuAction ? this.closest('lw-menu-item') ?? this : this;

        if (this.popoverTargetAction === 'show') {
          const showPopover = this.popoverElement.showPopover as unknown as (
            options: { source: HTMLElement }
          ) => void;
          showPopover.call(this.popoverElement, { source: popoverSource });
        } else if (this.popoverTargetAction === 'hide') {
          this.popoverElement.hidePopover();
        } else {
          const togglePopover = this.popoverElement.togglePopover as unknown as (
            options: { source: HTMLElement }
          ) => boolean;
          togglePopover.call(this.popoverElement, { source: popoverSource });
        }
      }
    }

    const form = this.closest('form');

    if (!form) return;

    if (this.type === 'submit') {
      form.requestSubmit();
    }

    if (this.type === 'reset') {
      form.reset();
    }
  };

  render() {
    return html`
      <button
        class="control"
        type=${this.type}
        name=${ifDefined(this.name || undefined)}
        value=${this.value}
        aria-pressed=${ifDefined(this.toggle ? String(this.pressed) : undefined)}
        ?disabled=${this.disabled}
        @click=${this.handleClick}
      >
        <slot name="leading-icon"></slot>
        <slot></slot>
        <slot name="trailing-icon"></slot>
      </button>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'lw-button': LwButton;
  }
}
