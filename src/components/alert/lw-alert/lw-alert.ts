import { LitElement, html } from 'lit';
import { customElement, property, query, queryAssignedElements, queryAssignedNodes, state } from 'lit/decorators.js';
import type { LwSemanticState } from '../../tag/lw-tag/lw-tag';
import { makeStyles, sharedStyles, tokenStyles } from '../../../styles/style-utils';
import feedbackSurfaceCss from '../feedback-surface.css?raw';
import cssText from './lw-alert.css?raw';

export type LwAlertPlacement = 'block-start' | 'block-end' | 'inline-start' | 'inline-end';
let nextId = 0;
type Trigger = HTMLButtonElement | HTMLInputElement;
const triggerOwners = new WeakMap<Trigger, LwAlert>();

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

  private readonly bindings = new Map<Trigger, {
    target: Element | null;
    targetId: string | null;
    action: string | null;
  }>();

  connectedCallback() {
    super.connectedCallback();
    if (this.hasUpdated) {
      this.syncTrigger();
      this.syncPopover();
    }
  }

  disconnectedCallback() {
    for (const trigger of this.bindings.keys()) this.releaseTrigger(trigger);
    this.open = false;
    super.disconnectedCallback();
  }

  private releaseTrigger(trigger: Trigger) {
    const binding = this.bindings.get(trigger);
    if (!binding) return;
    this.bindings.delete(trigger);
    triggerOwners.delete(trigger);

    // Browsers can expose a null target when the popover is in a descendant root.
    const current = trigger.popoverTargetElement;
    if (current === this.popoverElement || (!current && trigger.getAttribute('popovertarget') === '')) {
      if (!binding.targetId && binding.target) trigger.popoverTargetElement = binding.target;
      else {
        trigger.popoverTargetElement = null;
        if (binding.targetId === null) trigger.removeAttribute('popovertarget');
        else trigger.setAttribute('popovertarget', binding.targetId);
      }
    }
    if (trigger.popoverTargetAction === 'toggle') {
      if (binding.action === null) trigger.removeAttribute('popovertargetaction');
      else trigger.setAttribute('popovertargetaction', binding.action);
    }
  }

  private syncTrigger = () => {
    if (!this.isConnected || !this.popoverElement) return;
    const triggers = new Set(this.triggerElements);
    for (const trigger of this.bindings.keys()) {
      if (!triggers.has(trigger)) this.releaseTrigger(trigger);
    }
    for (const trigger of triggers) {
      if (!(trigger instanceof HTMLButtonElement ||
        (trigger instanceof HTMLInputElement && ['button', 'submit', 'reset'].includes(trigger.type)))) continue;
      if (this.bindings.has(trigger)) continue;
      triggerOwners.get(trigger)?.releaseTrigger(trigger);
      this.bindings.set(trigger, {
        target: trigger.popoverTargetElement,
        targetId: trigger.getAttribute('popovertarget'),
        action: trigger.getAttribute('popovertargetaction')
      });
      triggerOwners.set(trigger, this);
      trigger.popoverTargetElement = this.popoverElement;
      trigger.popoverTargetAction = 'toggle';
    }
  };

  private syncPopover() {
    if (!this.isConnected || !this.popoverElement || typeof this.popoverElement.showPopover !== 'function') return;
    if (this.open && !this.dismissed && !this.popoverElement.matches(':popover-open')) this.popoverElement.showPopover();
    if ((!this.open || this.dismissed) && this.popoverElement.matches(':popover-open')) this.popoverElement.hidePopover();
  }

  private handleToggle = (event: ToggleEvent) => {
    if (!this.isConnected) return;
    this.open = event.newState === 'open';
    if (this.open) this.dismissed = false;
  };
  private handleTriggerClick = () => {
    this.dismissed = false;
    const wasOpen = this.popoverElement?.matches(':popover-open') ?? false;
    queueMicrotask(() => {
      if (!this.isConnected) return;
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
