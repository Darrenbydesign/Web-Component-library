import { LitElement, html } from 'lit';
import { customElement } from 'lit/decorators.js';

import { makeStyles, sharedStyles, tokenStyles } from '../../../styles/style-utils';
import cssText from './lw-tab.css?raw';
import type { LwTabItem } from '../lw-tab-item/lw-tab-item';
import type { LwTabPanel } from '../lw-tab-panel/lw-tab-panel';

@customElement('lw-tab')
export class LwTab extends LitElement {
  static styles = [tokenStyles, sharedStyles, makeStyles(cssText)];

  connectedCallback() {
    super.connectedCallback();
    this.addEventListener('click', this.handleClick);
    this.addEventListener('keydown', this.handleKeyDown);
  }

  disconnectedCallback() {
    this.removeEventListener('click', this.handleClick);
    this.removeEventListener('keydown', this.handleKeyDown);
    super.disconnectedCallback();
  }

  firstUpdated() {
    this.assignDefaultSlots();
    this.syncSelection();
  }

  private assignDefaultSlots() {
    for (const child of Array.from(this.children)) {
      if (child.localName === 'lw-tab-item' && !child.getAttribute('slot')) {
        child.setAttribute('slot', 'tabs');
      }

      if (child.localName === 'lw-tab-panel' && !child.getAttribute('slot')) {
        child.setAttribute('slot', 'panels');
      }
    }
  }

  private handleSlotChange = () => {
    this.assignDefaultSlots();
    this.syncSelection();
  };

  private handleClick = (event: Event) => {
    const tab = event.composedPath().find((target) => target instanceof HTMLElement && target.localName === 'lw-tab-item') as
      | LwTabItem
      | undefined;

    if (tab && this.tabs.includes(tab) && !tab.disabled) {
      this.selectTab(tab);
    }
  };

  private handleKeyDown = (event: KeyboardEvent) => {
    const tabs = this.tabs.filter((tab) => !tab.disabled);
    const current = event.composedPath().find((target) => target instanceof HTMLElement && target.localName === 'lw-tab-item') as
      | LwTabItem
      | undefined;

    if (!current || !tabs.includes(current) || !tabs.length) return;

    const currentIndex = tabs.indexOf(current);
    const keyMap: Record<string, number> = {
      ArrowRight: currentIndex + 1,
      ArrowDown: currentIndex + 1,
      ArrowLeft: currentIndex - 1,
      ArrowUp: currentIndex - 1,
      Home: 0,
      End: tabs.length - 1
    };

    if (!(event.key in keyMap)) return;

    event.preventDefault();
    const nextIndex = (keyMap[event.key] + tabs.length) % tabs.length;
    this.selectTab(tabs[nextIndex]);
    tabs[nextIndex].focus();
  };

  private get tabs() {
    return Array.from(this.children).filter((child): child is LwTabItem => child.localName === 'lw-tab-item');
  }

  private get panels() {
    return Array.from(this.children).filter((child): child is LwTabPanel => child.localName === 'lw-tab-panel');
  }

  selectTab(tab: LwTabItem) {
    const panelName = tab.panel || tab.getAttribute('aria-controls') || '';

    for (const item of this.tabs) {
      item.selected = item === tab;
    }

    for (const panel of this.panels) {
      panel.selected = panel.name === panelName;
    }

    this.dispatchEvent(
      new CustomEvent('lw-tab-change', {
        bubbles: true,
        composed: true,
        detail: { panel: panelName }
      })
    );
  }

  syncSelection() {
    const tabs = this.tabs;
    const selectedTab = tabs.find((tab) => tab.selected) ?? tabs[0];

    if (selectedTab) {
      this.selectTab(selectedTab);
    }
  }

  render() {
    return html`
      <div class="tabs">
        <div class="tablist" role="tablist">
          <slot name="tabs" @slotchange=${this.handleSlotChange}></slot>
        </div>
        <div class="panels">
          <slot name="panels" @slotchange=${this.handleSlotChange}></slot>
        </div>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'lw-tab': LwTab;
  }
}
