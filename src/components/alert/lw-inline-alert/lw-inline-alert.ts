import { LitElement, html } from 'lit';
import { customElement, property, queryAssignedNodes, state } from 'lit/decorators.js';
import type { LwSemanticState } from '../../tag/lw-tag/lw-tag';
import { makeStyles, sharedStyles, tokenStyles } from '../../../styles/style-utils';
import feedbackSurfaceCss from '../feedback-surface.css?raw';
import cssText from './lw-inline-alert.css?raw';

@customElement('lw-inline-alert')
export class LwInlineAlert extends LitElement {
  static styles = [tokenStyles, sharedStyles, makeStyles(feedbackSurfaceCss), makeStyles(cssText)];

  @property({ reflect: true }) state: LwSemanticState = 'generic';
  @property({ type: Boolean, reflect: true }) dismissible = false;
  @property({ attribute: 'dismiss-label' }) dismissLabel = 'Dismiss alert';
  @property({ type: Boolean, reflect: true }) dismissed = false;

  @state() private hasHeader = false;
  @state() private hasActions = false;
  @queryAssignedNodes({ slot: 'header', flatten: true }) private headerNodes!: Node[];
  @queryAssignedNodes({ slot: 'actions', flatten: true }) private actionNodes!: Node[];

  private hasContent(nodes: Node[]) {
    return nodes.some((node) => node.nodeType !== Node.TEXT_NODE || Boolean(node.textContent?.trim()));
  }

  private syncSlots = () => {
    this.hasHeader = this.hasContent(this.headerNodes);
    this.hasActions = this.hasContent(this.actionNodes);
  };

  dismiss() {
    const dismissEvent = new CustomEvent('lw-inline-alert-dismiss', {
      bubbles: true,
      cancelable: true,
      composed: true
    });

    if (this.dispatchEvent(dismissEvent)) this.dismissed = true;
  }

  render() {
    const role = this.state === 'error' || this.state === 'warning' ? 'alert' : 'status';

    return html`
      <section class="feedback-surface" role=${role} aria-atomic="true">
        <div class="content">
          <header ?hidden=${!this.hasHeader}>
            <slot name="header" @slotchange=${this.syncSlots}></slot>
          </header>
          <div><slot></slot></div>
          <footer ?hidden=${!this.hasActions}>
            <slot name="actions" @slotchange=${this.syncSlots}></slot>
          </footer>
        </div>
        ${this.dismissible
          ? html`<button class="dismiss" type="button" aria-label=${this.dismissLabel} @click=${this.dismiss}>×</button>`
          : null}
      </section>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'lw-inline-alert': LwInlineAlert;
  }
}
