import { LitElement, html } from 'lit';
import { customElement, property, query } from 'lit/decorators.js';
import { ifDefined } from 'lit/directives/if-defined.js';

import { makeStyles, sharedStyles, tokenStyles } from '../../../styles/style-utils';
import cssText from './lw-button.css?raw';

export type LwButtonType = 'button' | 'submit' | 'reset';
export type LwButtonVariant = 'default' | 'primary' | 'ghost';

@customElement('lw-button')
export class LwButton extends LitElement {
  static styles = [tokenStyles, sharedStyles, makeStyles(cssText)];

  @property({ reflect: true }) type: LwButtonType = 'button';
  @property({ reflect: true }) name = '';
  @property({ reflect: true }) value = '';
  @property({ type: Boolean, reflect: true }) disabled = false;
  @property({ reflect: true }) variant: LwButtonVariant = 'default';

  @query('button') private buttonElement?: HTMLButtonElement;

  focus(options?: FocusOptions) {
    this.buttonElement?.focus(options);
  }

  private handleClick = () => {
    const form = this.closest('form');

    if (!form || this.disabled) return;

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
