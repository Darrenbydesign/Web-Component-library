import { LitElement, html, nothing } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import { classMap } from 'lit/directives/class-map.js';

import { makeStyles, sharedStyles, tokenStyles } from '../../../styles/style-utils';
import cssText from './lw-form-group.css?raw';

export type LwFormGroupOrientation = 'vertical' | 'horizontal';

export interface LwFormFieldContext {
  label: HTMLElement | null;
  message: HTMLElement | null;
}

interface LwFormFieldControl extends HTMLElement {
  setFormFieldContext?: (context: LwFormFieldContext) => void;
}

@customElement('lw-form-group')
export class LwFormGroup extends LitElement {
  static styles = [tokenStyles, sharedStyles, makeStyles(cssText)];
  private static nextId = 0;
  private readonly labelId = `lw-form-group-${++LwFormGroup.nextId}-label`;
  private readonly descriptionId = `lw-form-group-${LwFormGroup.nextId}-description`;
  private connectedLabelId = '';
  private connectedDescriptionId = '';
  private readonly fieldObserver = new MutationObserver(() => this.syncFieldContext());

  @property({ reflect: true }) label = '';
  @property({ reflect: true }) description = '';
  @property({ reflect: true }) orientation: LwFormGroupOrientation = 'vertical';
  @property({ attribute: 'for', reflect: true }) htmlFor = '';
  @state() private hasSlottedDescription = false;

  private get hasDescription() {
    return Boolean(this.description || this.hasSlottedDescription);
  }

  private handleDescriptionSlotChange = (event: Event) => {
    const slot = event.currentTarget as HTMLSlotElement;
    this.hasSlottedDescription = slot
      .assignedNodes({ flatten: true })
      .some((node) => node.textContent?.trim());
    this.syncFieldContext();
  };

  private getFieldControl() {
    return Array.from(this.children).find(
      (element): element is LwFormFieldControl => element.id === this.htmlFor
    ) ?? null;
  }

  private handleLabelClick = () => {
    this.getFieldControl()?.focus();
  };

  connectedCallback() {
    super.connectedCallback();
    this.fieldObserver.observe(this, {
      attributes: true,
      attributeFilter: ['id', 'slot'],
      characterData: true,
      childList: true,
      subtree: true
    });
  }

  disconnectedCallback() {
    this.fieldObserver.disconnect();
    super.disconnectedCallback();
  }

  firstUpdated() {
    this.syncFieldContext();
  }

  updated() {
    this.syncFieldContext();
  }

  private syncFieldContext = () => {
    if (!this.htmlFor) return;

    const control = this.getFieldControl();
    if (!control) return;

    const label = Array.from(this.children).find(
      (element): element is HTMLElement =>
        element instanceof HTMLElement && element.localName === 'lw-label'
    ) ?? null;
    const message = Array.from(this.children).find(
      (element): element is HTMLElement =>
        element instanceof HTMLElement && element.localName === 'lw-message'
    ) ?? null;

    const labelledBy = new Set(
      (control.getAttribute('aria-labelledby') ?? '').split(/\s+/).filter(Boolean)
    );
    if (this.connectedLabelId) labelledBy.delete(this.connectedLabelId);

    if (label) {
      if (!label.id) label.id = this.labelId;
      label.setAttribute('for', this.htmlFor);
      if (!control.setFormFieldContext) labelledBy.add(label.id);
      this.connectedLabelId = label.id;
    } else {
      this.connectedLabelId = '';
    }

    if (labelledBy.size) control.setAttribute('aria-labelledby', [...labelledBy].join(' '));
    else control.removeAttribute('aria-labelledby');

    const describedBy = new Set(
      (control.getAttribute('aria-describedby') ?? '').split(/\s+/).filter(Boolean)
    );
    if (this.connectedDescriptionId) describedBy.delete(this.connectedDescriptionId);

    if (message) {
      if (!message.id) message.id = this.descriptionId;
      describedBy.add(message.id);
      this.connectedDescriptionId = message.id;
    } else {
      this.connectedDescriptionId = '';
    }

    if (describedBy.size) control.setAttribute('aria-describedby', [...describedBy].join(' '));
    else control.removeAttribute('aria-describedby');

    control.setFormFieldContext?.({ label, message });
  };

  render() {
    const controlsClasses = {
      controls: true,
      'controls-horizontal': this.orientation === 'horizontal'
    };

    if (this.htmlFor) {
      return html`
        <div class="field">
          <div class="field-label" @click=${this.handleLabelClick}>
            <slot name="label" @slotchange=${this.syncFieldContext}></slot>
          </div>
          <div class="controls" data-orientation="vertical">
            <slot @slotchange=${this.syncFieldContext}></slot>
          </div>
          <div class="field-message">
            <slot name="message" @slotchange=${this.syncFieldContext}></slot>
          </div>
        </div>
      `;
    }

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
