import { LitElement, html } from 'lit';
import { customElement, property, query } from 'lit/decorators.js';
import { ifDefined } from 'lit/directives/if-defined.js';

import { makeStyles, sharedStyles, tokenStyles } from '../../../styles/style-utils';
import cssText from './lw-link.css?raw';

@customElement('lw-link')
export class LwLink extends LitElement {
  static styles = [tokenStyles, sharedStyles, makeStyles(cssText)];

  @property({ reflect: true }) href = '';
  @property({ reflect: true }) target = '';
  @property({ reflect: true }) rel = '';
  @property({ reflect: true }) download = '';

  @query('a') private anchorElement?: HTMLAnchorElement;

  get controlElement() {
    return this.anchorElement ?? null;
  }

  focus(options?: FocusOptions) {
    this.anchorElement?.focus(options);
  }

  render() {
    const rel = this.rel || (this.target === '_blank' ? 'noreferrer noopener' : undefined);
    const download = this.hasAttribute('download') ? this.download : undefined;

    return html`
      <a
        href=${ifDefined(this.href || undefined)}
        target=${ifDefined(this.target || undefined)}
        rel=${ifDefined(rel)}
        download=${ifDefined(download)}
      >
        <slot></slot>
      </a>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'lw-link': LwLink;
  }
}
