import { LitElement, html } from 'lit';
import { customElement, query, state } from 'lit/decorators.js';

import { makeStyles, sharedStyles, tokenStyles } from '../../../styles/style-utils';
import cssText from './lw-dialog.css?raw';

export interface LwDialogCloseDetail {
  returnValue: string;
}

@customElement('lw-dialog')
export class LwDialog extends LitElement {
  static styles = [tokenStyles, sharedStyles, makeStyles(cssText)];

  private invoker: HTMLElement | null = null;
  private readonly contentObserver = new MutationObserver(() => this.syncLabel());
  @state() private dialogLabel = '';
  @query('dialog') private dialogElement?: HTMLDialogElement;

  get open() {
    return this.dialogElement?.open ?? false;
  }

  get returnValue() {
    return this.dialogElement?.returnValue ?? '';
  }

  connectedCallback() {
    super.connectedCallback();
    this.addEventListener('click', this.handleHostClick);
    this.contentObserver.observe(this, { characterData: true, childList: true, subtree: true });
    this.syncLabel();
  }

  disconnectedCallback() {
    this.removeEventListener('click', this.handleHostClick);
    this.contentObserver.disconnect();
    if (this.open) {
      this.dialogElement?.close();
      this.removeAttribute('open');
    }
    super.disconnectedCallback();
  }

  focus(options?: FocusOptions) {
    this.dialogElement?.focus(options);
  }

  showModal(invoker?: HTMLElement | null) {
    const dialog = this.dialogElement;
    if (!dialog || dialog.open) return;

    this.invoker = invoker ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null);
    dialog.showModal();
    this.toggleAttribute('open', true);

    requestAnimationFrame(() => {
      if (!this.isConnected || !dialog.open) return;
      const initialFocus = this.querySelector<HTMLElement>('[autofocus], [data-dialog-initial-focus]');
      if (initialFocus) initialFocus.focus();
      else dialog.focus();
    });
  }

  close(returnValue = '') {
    if (!this.dialogElement?.open) return;
    this.dialogElement.close(returnValue);
  }

  private syncLabel = () => {
    const heading = Array.from(this.children).find(
      (child): child is HTMLElement => child instanceof HTMLElement && child.slot === 'heading'
    );
    this.dialogLabel = heading?.textContent?.trim() ?? '';
  };

  private handleHostClick = (event: Event) => {
    const closeControl = event.composedPath().find(
      (item): item is HTMLElement => item instanceof HTMLElement && item.hasAttribute('data-dialog-close')
    );
    if (!closeControl) return;

    const returnValue = closeControl.dataset.dialogValue
      ?? ('value' in closeControl ? String(closeControl.value ?? '') : '');
    this.close(returnValue);
  };

  private handleClose = () => {
    if (this.open) return;
    this.toggleAttribute('open', false);
    const returnValue = this.returnValue;
    this.dispatchEvent(new CustomEvent<LwDialogCloseDetail>('lw-dialog-close', {
      bubbles: true,
      composed: true,
      detail: { returnValue }
    }));

    const invoker = this.invoker;
    this.invoker = null;
    if (invoker?.isConnected) requestAnimationFrame(() => {
      if (!this.open && document.activeElement === document.body) invoker.focus();
    });
  };

  private handleSlotChange = () => this.syncLabel();

  render() {
    return html`
      <dialog aria-label=${this.dialogLabel} @close=${this.handleClose}>
        <div class="surface" part="surface">
          <header part="header">
            <slot name="heading" @slotchange=${this.handleSlotChange}></slot>
            <slot name="close"></slot>
          </header>
          <div class="content" part="content"><slot></slot></div>
          <footer part="actions"><slot name="actions"></slot></footer>
        </div>
      </dialog>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'lw-dialog': LwDialog;
  }
}
