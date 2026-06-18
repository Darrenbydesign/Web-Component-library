import { LitElement, html, nothing } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';

import { makeStyles, sharedStyles, tokenStyles } from '../../../styles/style-utils';
import cssText from './lw-form-group.css?raw';

export type LwFormGroupOrientation = 'vertical' | 'horizontal';

@customElement('lw-form-group')
export class LwFormGroup extends LitElement {
  static styles = [tokenStyles, sharedStyles, makeStyles(cssText)];

  @property({ reflect: true }) label = '';
  @property({ reflect: true }) description = '';
  @property({ reflect: true }) orientation: LwFormGroupOrientation = 'vertical';

  render() {
    const controlsClasses = {
      controls: true,
      'controls-horizontal': this.orientation === 'horizontal'
    };

    return html`
      <fieldset>
        <legend><slot name="label">${this.label || nothing}</slot></legend>
        <div class="description"><slot name="description">${this.description || nothing}</slot></div>
        <div class=${classMap(controlsClasses)} data-orientation=${this.orientation}>
          <slot></slot>
        </div>
      </fieldset>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'lw-form-group': LwFormGroup;
  }
}
