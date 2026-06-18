import { LitElement, html, nothing } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { ifDefined } from 'lit/directives/if-defined.js';

import { makeStyles, sharedStyles, tokenStyles } from '../../styles/style-utils';
import { ensureIconSprite, getIconSymbol } from './icon-registry';
import type { LwIconSize, LwIconStyle } from './icon-types';
import cssText from './lw-icon.css?raw';

@customElement('lw-icon')
export class LwIcon extends LitElement {
  static styles = [tokenStyles, sharedStyles, makeStyles(cssText)];

  @property({ reflect: true }) name = '';
  @property({ attribute: 'icon-style', reflect: true }) iconStyle: LwIconStyle = 'solid';
  @property({ reflect: true }) size: LwIconSize = 'medium';
  @property({ reflect: true }) label = '';

  connectedCallback() {
    super.connectedCallback();
    ensureIconSprite(this.iconStyle);
  }

  updated(changedProperties: Map<string, unknown>) {
    if (changedProperties.has('iconStyle')) {
      ensureIconSprite(this.iconStyle);
    }
  }

  render() {
    const symbol = getIconSymbol(this.iconStyle, this.name);

    if (!symbol) {
      return nothing;
    }

    const isInformative = Boolean(this.label);

    return html`
      <svg
        aria-hidden=${ifDefined(isInformative ? undefined : 'true')}
        aria-label=${ifDefined(isInformative ? this.label : undefined)}
        focusable="false"
        role=${ifDefined(isInformative ? 'img' : undefined)}
        viewBox=${symbol.viewBox}
      >
        <use href="#${symbol.id}"></use>
      </svg>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'lw-icon': LwIcon;
  }
}
