import { LitElement, html, type PropertyValues } from 'lit';
import { customElement, property, queryAssignedNodes, state } from 'lit/decorators.js';
import type { LwSemanticState } from '../../tag/lw-tag/lw-tag';
import { makeStyles, sharedStyles, tokenStyles } from '../../../styles/style-utils';
import feedbackSurfaceCss from '../../alert/feedback-surface.css?raw';
import cssText from './lw-toast.css?raw';

export type LwToastCloseReason = 'dismiss' | 'programmatic' | 'timeout';

const MINIMUM_TIMEOUT = 6000;
const WORDS_PER_EXTENSION = 120;

@customElement('lw-toast')
export class LwToast extends LitElement {
  static styles = [tokenStyles, sharedStyles, makeStyles(feedbackSurfaceCss), makeStyles(cssText)];

  @property({ reflect: true }) state: LwSemanticState = 'generic';
  @property({ type: Boolean, reflect: true }) open = false;
  @property({ type: Boolean, reflect: true }) dismissible = true;
  @property({ attribute: 'dismiss-label' }) dismissLabel = 'Dismiss notification';
  @property({ type: Number }) timeout = 0;

  @queryAssignedNodes({ flatten: true }) private messageNodes!: Node[];
  @queryAssignedNodes({ slot: 'actions', flatten: true }) private actionNodes!: Node[];
  @state() private hasActions = false;

  private timer?: ReturnType<typeof setTimeout>;
  private timerStartedAt = 0;
  private remainingDuration = 0;
  private timerPaused = false;
  private pointerInside = false;
  private focusInside = false;

  connectedCallback() {
    super.connectedCallback();
    if (this.timerPaused) this.resumeTimer();
  }

  disconnectedCallback() {
    this.pauseTimer();
    this.pointerInside = false;
    this.focusInside = false;
    super.disconnectedCallback();
  }

  protected updated(changedProperties: PropertyValues<this>) {
    if (changedProperties.has('open') || changedProperties.has('timeout')) {
      if (this.open && this.timeout > 0) this.startTimer();
      else this.clearTimer();
    }
  }

  show() {
    if (this.open) this.startTimer();
    else this.open = true;
  }

  close(reason: LwToastCloseReason = 'programmatic') {
    const closeEvent = new CustomEvent<{ reason: LwToastCloseReason }>('lw-toast-close', {
      bubbles: true,
      cancelable: true,
      composed: true,
      detail: { reason }
    });

    if (!this.dispatchEvent(closeEvent)) return false;

    this.open = false;
    return true;
  }

  private get readingDuration() {
    const words = this.messageNodes
      .map((node) => node.textContent ?? '')
      .join(' ')
      .trim()
      .split(/\s+/)
      .filter(Boolean).length;
    const extensions = Math.max(0, Math.ceil(words / WORDS_PER_EXTENSION) - 1);

    return Math.max(this.timeout, MINIMUM_TIMEOUT + extensions * 1000);
  }

  private clearTimer() {
    if (this.timer !== undefined) clearTimeout(this.timer);
    this.timer = undefined;
    this.timerPaused = false;
  }

  private scheduleTimer(duration: number) {
    this.remainingDuration = duration;
    this.timerStartedAt = performance.now();
    this.timer = setTimeout(() => {
      this.timer = undefined;
      this.close('timeout');
    }, duration);
  }

  private startTimer() {
    this.clearTimer();
    if (!this.open || this.timeout <= 0) return;

    this.remainingDuration = this.readingDuration;
    if (!this.isConnected || this.pointerInside || this.focusInside) this.timerPaused = true;
    else this.scheduleTimer(this.remainingDuration);
  }

  private pauseTimer() {
    if (this.timer === undefined) return;

    clearTimeout(this.timer);
    this.timer = undefined;
    this.remainingDuration = Math.max(0, this.remainingDuration - (performance.now() - this.timerStartedAt));
    this.timerPaused = true;
  }

  private resumeTimer() {
    if (
      !this.isConnected ||
      !this.timerPaused ||
      this.pointerInside ||
      this.focusInside ||
      !this.open ||
      this.timeout <= 0
    ) return;

    this.timerPaused = false;
    if (this.remainingDuration > 0) this.scheduleTimer(this.remainingDuration);
    else this.close('timeout');
  }

  private handlePointerEnter = () => {
    this.pointerInside = true;
    this.pauseTimer();
  };

  private handlePointerLeave = () => {
    this.pointerInside = false;
    this.resumeTimer();
  };

  private handleFocusIn = () => {
    this.focusInside = true;
    this.pauseTimer();
  };

  private handleFocusOut = (event: FocusEvent) => {
    const nextTarget = event.relatedTarget;
    if (!(nextTarget instanceof Node) || (!this.contains(nextTarget) && !this.shadowRoot?.contains(nextTarget))) {
      this.focusInside = false;
      this.resumeTimer();
    }
  };

  private handleMessageChange = () => {
    if (this.open && this.timeout > 0) this.startTimer();
  };

  private handleActionChange = () => {
    this.hasActions = this.actionNodes.some(
      (node) => node.nodeType !== Node.TEXT_NODE || Boolean(node.textContent?.trim())
    );
  };

  render() {
    const role = this.state === 'error' || this.state === 'warning' ? 'alert' : 'status';

    return html`
      <section
        class="feedback-surface"
        role=${role}
        aria-atomic="true"
        @pointerenter=${this.handlePointerEnter}
        @pointerleave=${this.handlePointerLeave}
        @focusin=${this.handleFocusIn}
        @focusout=${this.handleFocusOut}
      >
        <div class="message"><slot @slotchange=${this.handleMessageChange}></slot></div>
        <div class="actions" ?hidden=${!this.hasActions}>
          <slot name="actions" @slotchange=${this.handleActionChange}></slot>
        </div>
        ${this.dismissible
          ? html`<button class="dismiss" type="button" aria-label=${this.dismissLabel} @click=${() => this.close('dismiss')}>×</button>`
          : null}
      </section>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'lw-toast': LwToast;
  }
}
