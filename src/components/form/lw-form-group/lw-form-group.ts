import { LitElement, html, nothing } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import { classMap } from 'lit/directives/class-map.js';

import { makeStyles, sharedStyles, tokenStyles } from '../../../styles/style-utils';
import cssText from './lw-form-group.css?raw';

export type LwFormGroupOrientation = 'vertical' | 'horizontal';

@customElement('lw-form-group')
export class LwFormGroup extends LitElement {
  static styles = [tokenStyles, sharedStyles, makeStyles(cssText)];
  private static nextId = 0;
  private readonly descriptionId = `lw-form-group-${++LwFormGroup.nextId}-description`;

  @property({ reflect: true }) label = '';
  @property({ reflect: true }) description = '';
  @property({ reflect: true }) orientation: LwFormGroupOrientation = 'vertical';
  @state() private hasSlottedDescription = false;

  private get hasDescription() {
    return Boolean(this.description || this.hasSlottedDescription);
  }

  private handleDescriptionSlotChange = (event: Event) => {
    const slot = event.currentTarget as HTMLSlotElement;
    this.hasSlottedDescription = slot
      .assignedNodes({ flatten: true })
      .some((node) => node.textContent?.trim());
  };

  render() {
    const controlsClasses = {
      controls: true,
      'controls-horizontal': this.orientation === 'horizontal'
    };

    return html`
      <fieldset aria-describedby=${ifDefined(this.hasDescription ? this.descriptionId : undefined)}>
        <legend><slot name="label">${this.label || nothing}</slot></legend>
        <div class="description" id=${this.descriptionId}>
          <slot name="description" @slotchange=${this.handleDescriptionSlotChange}>${this.description || nothing}</slot>
        </div>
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
