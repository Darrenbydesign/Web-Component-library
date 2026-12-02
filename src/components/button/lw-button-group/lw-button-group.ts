import { LitElement, html, type PropertyValues } from 'lit';
import { customElement, property } from 'lit/decorators.js';

import { makeStyles, sharedStyles, tokenStyles } from '../../../styles/style-utils';
import type { LwButton } from '../lw-button/lw-button';
import cssText from './lw-button-group.css?raw';

export type LwButtonGroupGap = 'none' | 'small' | 'medium' | 'large';
export type LwButtonGroupSelection = 'none' | 'single' | 'multiple';

export interface LwButtonGroupChangeDetail {
  pressedButtons: LwButton[];
  values: string[];
}

@customElement('lw-button-group')
export class LwButtonGroup extends LitElement {
  static styles = [tokenStyles, sharedStyles, makeStyles(cssText)];

  @property({ reflect: true }) gap: LwButtonGroupGap = 'medium';
  @property({ reflect: true }) selection: LwButtonGroupSelection = 'none';

  private readonly managedToggleButtons = new Set<LwButton>();
  private readonly buttonObserver = new MutationObserver(() => this.queueButtonSync());
  private syncQueued = false;

  get pressedButtons() {
    return this.buttons.filter((button) => button.pressed);
  }

  get values() {
    return this.pressedButtons.map((button) => button.value || button.textContent?.trim() || '');
  }

  private get buttons() {
    return Array.from(this.children).filter(
      (element): element is LwButton => element.localName === 'lw-button'
    );
  }

  connectedCallback() {
    super.connectedCallback();

    if (!this.hasAttribute('role')) {
      this.setAttribute('role', 'group');
    }

    this.addEventListener('click', this.handleClick);
    this.addEventListener('keydown', this.handleKeyDown);
    this.buttonObserver.observe(this, {
      attributes: true,
      attributeFilter: ['disabled', 'pressed'],
      childList: true,
      subtree: true
    });
  }

  disconnectedCallback() {
    this.removeEventListener('click', this.handleClick);
    this.removeEventListener('keydown', this.handleKeyDown);
    this.buttonObserver.disconnect();
    this.restoreManagedButtons();
    super.disconnectedCallback();
  }

  firstUpdated() {
    this.syncButtons();
  }

  protected updated(changedProperties: PropertyValues<this>) {
    if (changedProperties.has('selection')) this.syncButtons();
  }

  private queueButtonSync = () => {
    if (this.syncQueued) return;
    this.syncQueued = true;
    queueMicrotask(() => {
      this.syncQueued = false;
      this.syncButtons();
    });
  };

  private restoreManagedButtons() {
    for (const button of this.managedToggleButtons) {
      button.toggle = false;
      if (button.controlElement) button.controlElement.tabIndex = 0;
    }
    this.managedToggleButtons.clear();
  }

  private syncButtons(focusButton?: LwButton) {
    const buttons = this.buttons;
    const enabledButtons = buttons.filter((button) => !button.disabled);

    if (this.selection === 'none') {
      this.restoreManagedButtons();
      for (const button of enabledButtons) {
        if (button.controlElement) button.controlElement.tabIndex = 0;
      }
      return;
    }

    for (const button of buttons) {
      if (!button.toggle) {
        this.managedToggleButtons.add(button);
        button.toggle = true;
      }
    }

    if (this.selection === 'single') {
      const firstPressed = buttons.find((button) => button.pressed && !button.disabled);
      for (const button of buttons) {
        if (button.pressed && button !== firstPressed) button.pressed = false;
      }
    }

    const tabStop = focusButton && !focusButton.disabled
      ? focusButton
      : enabledButtons.find((button) => button.pressed) ?? enabledButtons[0];

    for (const button of buttons) {
      if (button.controlElement) button.controlElement.tabIndex = button === tabStop ? 0 : -1;
    }
  }

  private directButtonFromEvent(event: Event) {
    return event.composedPath().find(
      (item): item is LwButton => item instanceof HTMLElement
        && item.localName === 'lw-button'
        && item.parentElement === this
    ) ?? null;
  }

  private handleClick = (event: Event) => {
    if (this.selection === 'none') return;
    const button = this.directButtonFromEvent(event);
    if (!button || button.disabled) return;

    if (this.selection === 'single') {
      for (const candidate of this.buttons) candidate.pressed = candidate === button;
    }

    this.syncButtons(button);
    this.dispatchEvent(new CustomEvent<LwButtonGroupChangeDetail>('lw-button-group-change', {
      bubbles: true,
      composed: true,
      detail: { pressedButtons: this.pressedButtons, values: this.values }
    }));
  };

  private handleKeyDown = (event: KeyboardEvent) => {
    if (this.selection === 'none') return;
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) return;

    const current = this.directButtonFromEvent(event);
    const enabledButtons = this.buttons.filter((button) => !button.disabled);
    if (!current || !enabledButtons.length) return;

    event.preventDefault();
    const currentIndex = enabledButtons.indexOf(current);
    let nextButton: LwButton;

    if (event.key === 'Home') nextButton = enabledButtons[0];
    else if (event.key === 'End') nextButton = enabledButtons.at(-1)!;
    else {
      const direction = event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1 : 1;
      nextButton = enabledButtons[(currentIndex + direction + enabledButtons.length) % enabledButtons.length];
    }

    this.syncButtons(nextButton);
    nextButton.focus();
  };

  render() {
    return html`<slot @slotchange=${this.queueButtonSync}></slot>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'lw-button-group': LwButtonGroup;
  }
}
