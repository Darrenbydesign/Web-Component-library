import { LitElement, html, nothing } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { ifDefined } from 'lit/directives/if-defined.js';

import { makeStyles, sharedStyles, tokenStyles } from '../../../styles/style-utils';
import cssText from './lw-form-group.css?raw';

export type LwFormGroupOrientation = 'vertical' | 'horizontal';

export interface LwFormFieldContext {
  label: HTMLElement | null;
  message: HTMLElement | null;
}

interface LwFormFieldControl extends HTMLElement {
  activateFromLabel?: () => void;
  setFormFieldContext?: (context: LwFormFieldContext) => void;
}

@customElement('lw-form-group')
export class LwFormGroup extends LitElement {
  static styles = [tokenStyles, sharedStyles, makeStyles(cssText)];
  private static nextId = 0;
  private readonly descriptionId = `lw-form-group-${++LwFormGroup.nextId}-description`;
  private static readonly owners = new WeakMap<Element, LwFormGroup>();
  private control: LwFormFieldControl | null = null;
  private managedLabel: (HTMLElement & { htmlFor: string }) | null = null;
  private managedFor = '';
  private readonly references = new Map<string, string>();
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

  private handleLabelClick = (event: MouseEvent) => {
    if (event.defaultPrevented) return;

    const control = this.getFieldControl();
    if (control?.activateFromLabel) control.activateFromLabel();
    else control?.focus();
    event.preventDefault();
  };

  connectedCallback() {
    super.connectedCallback();
    if (this.hasUpdated) this.syncFieldContext();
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
    this.releaseField();
    super.disconnectedCallback();
  }

  updated() {
    this.syncFieldContext();
  }

  private releaseField() {
    if (this.managedLabel) {
      if (this.managedLabel.htmlFor === this.managedFor) this.managedLabel.htmlFor = '';
      LwFormGroup.owners.delete(this.managedLabel);
      this.managedLabel = null;
    }
    if (!this.control) return;
    for (const [attribute, id] of this.references) {
      const ids = (this.control.getAttribute(attribute) ?? '').split(/\s+/).filter(token => token && token !== id);
      if (ids.length) this.control.setAttribute(attribute, ids.join(' '));
      else this.control.removeAttribute(attribute);
    }
    this.references.clear();
    this.control.setFormFieldContext?.({ label: null, message: null });
    LwFormGroup.owners.delete(this.control);
    this.control = null;
  }

  private addReference(control: HTMLElement, attribute: string, id: string) {
    const ids = new Set((control.getAttribute(attribute) ?? '').split(/\s+/).filter(Boolean));
    if (ids.has(id)) return;
    ids.add(id);
    this.references.set(attribute, id);
    control.setAttribute(attribute, [...ids].join(' '));
  }

  private syncFieldContext = () => {
    this.releaseField();
    if (!this.isConnected || !this.htmlFor) return;
    const control = this.getFieldControl();
    if (!control) return;
    LwFormGroup.owners.get(control)?.releaseField();
    LwFormGroup.owners.set(control, this);
    this.control = control;
    const label = Array.from(this.children).find(
      (element): element is HTMLElement =>
        element instanceof HTMLElement && element.slot === 'label'
    ) ?? null;
    const message = Array.from(this.children).find(
      (element): element is HTMLElement =>
        element instanceof HTMLElement && element.slot === 'message'
    ) ?? null;

    if (label) {
      LwFormGroup.owners.get(label)?.releaseField();
      if (!label.id) label.id = 'lw-field-label-' + ++LwFormGroup.nextId;
      const target = label as HTMLElement & { htmlFor: string };
      if ('htmlFor' in target && !target.htmlFor) {
        this.managedLabel = target;
        this.managedFor = this.htmlFor;
        target.htmlFor = this.htmlFor;
        LwFormGroup.owners.set(label, this);
      }
      if (!control.setFormFieldContext) this.addReference(control, 'aria-labelledby', label.id);
    }
    if (message) {
      if (!message.id) message.id = 'lw-field-message-' + ++LwFormGroup.nextId;
      this.addReference(control, 'aria-describedby', message.id);
    }
    control.setFormFieldContext?.({ label, message });
  };

  render() {
    if (this.htmlFor) {
      return html`
        <slot
          name="label"
          @click=${this.handleLabelClick}
          @slotchange=${this.syncFieldContext}
        ></slot>
        <slot @slotchange=${this.syncFieldContext}></slot>
        <slot name="message" @slotchange=${this.syncFieldContext}></slot>
      `;
    }

    return html`
      <fieldset aria-describedby=${ifDefined(this.hasDescription ? this.descriptionId : undefined)}>
        <legend><slot name="label">${this.label || nothing}</slot></legend>
        <slot
          name="description"
          id=${this.descriptionId}
          @slotchange=${this.handleDescriptionSlotChange}
        >${this.description || nothing}</slot>
        <slot></slot>
      </fieldset>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'lw-form-group': LwFormGroup;
  }
}
