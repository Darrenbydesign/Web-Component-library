import { LitElement, html } from 'lit';
import { customElement, property, query, queryAssignedElements } from 'lit/decorators.js';
import { makeStyles, sharedStyles, tokenStyles } from '../../../styles/style-utils';
import cssText from './lw-tooltip.css?raw';

export type LwTooltipPlacement = 'block-start' | 'block-end' | 'inline-start' | 'inline-end';
let nextId = 0;

@customElement('lw-tooltip')
export class LwTooltip extends LitElement {
  static styles = [tokenStyles, sharedStyles, makeStyles(cssText)];
  @property() content = '';
  @property({ reflect: true }) placement: LwTooltipPlacement = 'block-start';
  @property({ type: Boolean, reflect: true }) open = false;

  private readonly tooltipId = `lw-tooltip-${++nextId}`;
  private readonly anchorName = `--${this.tooltipId}-anchor`;
  @queryAssignedElements({ slot: 'tooltip-trigger', flatten: true }) private triggers!: HTMLElement[];
  @query('[popover]') private popoverElement?: HTMLElement;

  // A trigger cannot reference a tooltip ID inside a descendant shadow root.
  private readonly description = document.createElement('span');
  private readonly described = new Set<HTMLElement>();
  private readonly textObserver = new MutationObserver(() => this.syncText());

  connectedCallback() {
    super.connectedCallback();
    if (this.hasUpdated) {
      this.syncDescription();
      this.syncPopover();
    }
  }

  disconnectedCallback() {
    this.textObserver.disconnect();
    for (const trigger of this.described) this.releaseDescription(trigger);
    this.description.remove();
    this.open = false;
    super.disconnectedCallback();
  }

  protected updated() {
    this.syncText();
    this.syncPopover();
  }

  private syncText = () => {
    if (!this.isConnected) return;
    const nodes = this.popoverElement?.querySelector('slot')?.assignedNodes() ?? [];
    this.textObserver.disconnect();
    for (const node of nodes) {
      this.textObserver.observe(node, { childList: true, characterData: true, subtree: true });
    }
    const text = nodes.length ? nodes.map(node => node.textContent).join('') : this.content;
    if (this.description.textContent !== text) this.description.textContent = text;
  };

  private releaseDescription(trigger: HTMLElement) {
    this.described.delete(trigger);
    const ids = (trigger.getAttribute('aria-describedby') ?? '').split(/\s+/).filter(Boolean);
    if (ids.includes(this.description.id)) {
      const remaining = ids.filter(id => id !== this.description.id);
      if (remaining.length) trigger.setAttribute('aria-describedby', remaining.join(' '));
      else trigger.removeAttribute('aria-describedby');
    } else if (trigger.ariaDescribedByElements?.includes(this.description)) {
      trigger.ariaDescribedByElements = trigger.ariaDescribedByElements.filter(node => node !== this.description);
    }
  }

  private syncDescription = () => {
    if (!this.isConnected) return;
    const triggers = new Set(this.triggers);
    for (const trigger of this.described) {
      if (!triggers.has(trigger)) this.releaseDescription(trigger);
    }
    if (!triggers.size) {
      this.description.remove();
      this.open = false;
      return;
    }
    if (this.description.parentNode !== this) {
      this.description.id = this.tooltipId + '-description';
      this.description.hidden = true;
      this.description.slot = 'description';
      this.append(this.description);
    }
    this.syncText();
    for (const trigger of triggers) {
      if (this.described.has(trigger)) continue;
      const ids = trigger.getAttribute('aria-describedby')?.trim();
      const references = trigger.ariaDescribedByElements;
      if (!ids && references?.length) {
        trigger.ariaDescribedByElements = [...references, this.description];
      } else {
        trigger.setAttribute('aria-describedby', [ids, this.description.id].filter(Boolean).join(' '));
      }
      this.described.add(trigger);
    }
  };

  private syncPopover() {
    if (!this.isConnected || !this.popoverElement || typeof this.popoverElement.showPopover !== 'function') return;
    if (this.open && !this.popoverElement.matches(':popover-open')) this.popoverElement.showPopover();
    if (!this.open && this.popoverElement.matches(':popover-open')) this.popoverElement.hidePopover();
  }

  private show = () => { this.open = true; };
  private hide = () => { this.open = false; };

  render() {
    return html`
      <span class="trigger" style=${`anchor-name: ${this.anchorName}`} @pointerenter=${this.show} @pointerleave=${this.hide} @focusin=${this.show} @focusout=${this.hide} @keydown=${(event: KeyboardEvent) => event.key === 'Escape' && this.hide()}>
        <slot name="tooltip-trigger" @slotchange=${this.syncDescription}></slot>
      </span>
      <span id=${this.tooltipId} class="tooltip" role="tooltip" popover="manual" style=${`position-anchor: ${this.anchorName}`}>
        <slot @slotchange=${this.syncText}>${this.content}</slot>
      </span>
    `;
  }
}

declare global { interface HTMLElementTagNameMap { 'lw-tooltip': LwTooltip; } }
