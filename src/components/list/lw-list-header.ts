import { LitElement, html, nothing } from 'lit';
import { customElement, property } from 'lit/decorators.js';

import { makeStyles, sharedStyles, tokenStyles } from '../../styles/style-utils';
import cssText from './lw-list-header.css?raw';

export type LwListHeaderDensity = 'comfortable' | 'compact';
type HeadingLevel = 2 | 3 | 4 | 5 | 6;

@customElement('lw-list-header')
export class LwListHeader extends LitElement {
  static styles = [tokenStyles, sharedStyles, makeStyles(cssText)];

  @property({ reflect: true }) overline = '';
  @property({ reflect: true }) heading = '';
  @property({ reflect: true }) subtitle = '';
  @property({ type: Number, attribute: 'heading-level' }) headingLevel: HeadingLevel = 3;
  @property({ reflect: true }) density: LwListHeaderDensity = 'comfortable';

  renderHeading() {
    const content = html`<slot name="heading">${this.heading}</slot>`;

    switch (this.headingLevel) {
      case 2:
        return html`<h2 class="heading">${content}</h2>`;
      case 4:
        return html`<h4 class="heading">${content}</h4>`;
      case 5:
        return html`<h5 class="heading">${content}</h5>`;
      case 6:
        return html`<h6 class="heading">${content}</h6>`;
      default:
        return html`<h3 class="heading">${content}</h3>`;
    }
  }

  render() {
    return html`
      <div class="header">
        <div class="overline"><slot name="overline">${this.overline || nothing}</slot></div>
        ${this.renderHeading()}
        <div class="subtitle"><slot name="subtitle">${this.subtitle || nothing}</slot></div>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'lw-list-header': LwListHeader;
  }
}
