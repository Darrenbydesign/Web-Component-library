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

  protected updated() { this.syncPopover(); }

  private syncDescription = () => {
    for (const trigger of this.triggers) {
      const ids = new Set((trigger.getAttribute('aria-describedby') ?? '').split(/\s+/).filter(Boolean));
      ids.add(this.tooltipId);
      trigger.setAttribute('aria-describedby', [...ids].join(' '));
      if ('ariaDescribedByElements' in trigger && this.popoverElement) {
        (trigger as HTMLElement & { ariaDescribedByElements: Element[] }).ariaDescribedByElements = [this.popoverElement];
      }
    }
  };

  private syncPopover() {
    if (!this.popoverElement || typeof this.popoverElement.showPopover !== 'function') return;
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
        <slot>${this.content}</slot>
      </span>
    `;
  }
}

declare global { interface HTMLElementTagNameMap { 'lw-tooltip': LwTooltip; } }
