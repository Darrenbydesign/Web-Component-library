import { LitElement, html } from 'lit';
import { customElement, property, query, queryAssignedElements, queryAssignedNodes, state } from 'lit/decorators.js';
import type { LwSemanticState } from '../../tag/lw-tag/lw-tag';
import { makeStyles, sharedStyles, tokenStyles } from '../../../styles/style-utils';
import feedbackSurfaceCss from '../feedback-surface.css?raw';
import cssText from './lw-alert.css?raw';

export type LwAlertPlacement = 'block-start' | 'block-end' | 'inline-start' | 'inline-end';
let nextId = 0;

@customElement('lw-alert')
export class LwAlert extends LitElement {
  static styles = [tokenStyles, sharedStyles, makeStyles(feedbackSurfaceCss), makeStyles(cssText)];
  @property({ reflect: true }) state: LwSemanticState = 'generic';
  @property({ reflect: true }) placement: LwAlertPlacement = 'block-end';
  @property({ type: Boolean, reflect: true }) dismissible = false;
  @property({ attribute: 'dismiss-label' }) dismissLabel = 'Dismiss alert';
  @property({ type: Boolean, reflect: true }) open = false;
  @property({ type: Boolean, reflect: true }) dismissed = false;

  private readonly anchorName = `--lw-alert-${++nextId}-anchor`;
  @state() private hasHeader = false;
  @state() private hasActions = false;
  @query('[popover]') private popoverElement?: HTMLElement;
  @queryAssignedElements({ slot: 'alert-trigger', flatten: true }) private triggerElements!: HTMLElement[];
  @queryAssignedNodes({ slot: 'header', flatten: true }) private headerNodes!: Node[];
  @queryAssignedNodes({ slot: 'actions', flatten: true }) private actionNodes!: Node[];

  protected updated() { this.syncPopover(); }
  private hasContent(nodes: Node[]) { return nodes.some((node) => node.nodeType !== Node.TEXT_NODE || Boolean(node.textContent?.trim())); }
  private syncSlots = () => { this.hasHeader = this.hasContent(this.headerNodes); this.hasActions = this.hasContent(this.actionNodes); };

  private syncTrigger = () => {
    if (!this.popoverElement) return;
    for (const trigger of this.triggerElements) {
      if (trigger instanceof HTMLButtonElement || (trigger instanceof HTMLInputElement && ['button', 'submit', 'reset'].includes(trigger.type))) {
        trigger.popoverTargetElement = this.popoverElement;
        trigger.popoverTargetAction = 'toggle';
      }
    }
  };

  private syncPopover() {
    if (!this.popoverElement || typeof this.popoverElement.showPopover !== 'function') return;
    if (this.open && !this.dismissed && !this.popoverElement.matches(':popover-open')) this.popoverElement.showPopover();
    if ((!this.open || this.dismissed) && this.popoverElement.matches(':popover-open')) this.popoverElement.hidePopover();
  }

  private handleToggle = (event: ToggleEvent) => {
    this.open = event.newState === 'open';
    if (this.open) this.dismissed = false;
  };
  private handleTriggerClick = () => {
    this.dismissed = false;
    const wasOpen = this.popoverElement?.matches(':popover-open') ?? false;
    queueMicrotask(() => {
      const isOpen = this.popoverElement?.matches(':popover-open') ?? false;
      if (isOpen === wasOpen) this.open = !wasOpen;
    });
  };
  private dismiss = () => {
    this.open = false;
    this.dismissed = true;
    this.dispatchEvent(new CustomEvent('lw-alert-dismiss', { bubbles: true, composed: true }));
  };

  render() {
    const role = this.state === 'error' || this.state === 'warning' ? 'alert' : 'status';
    return html`
      <span class="trigger" style=${`anchor-name: ${this.anchorName}`} @click=${this.handleTriggerClick}><slot name="alert-trigger" @slotchange=${this.syncTrigger}></slot></span>
      <section class="feedback-surface" role=${role} popover="manual" style=${`position-anchor: ${this.anchorName}`} @toggle=${this.handleToggle}>
        <div class="content">
          <header ?hidden=${!this.hasHeader}><slot name="header" @slotchange=${this.syncSlots}></slot></header>
          <div><slot></slot></div>
          <footer ?hidden=${!this.hasActions}><slot name="actions" @slotchange=${this.syncSlots}></slot></footer>
        </div>
        ${this.dismissible ? html`<button class="dismiss" type="button" aria-label=${this.dismissLabel} @click=${this.dismiss}>×</button>` : null}
      </section>
    `;
  }
}

declare global { interface HTMLElementTagNameMap { 'lw-alert': LwAlert; } }
