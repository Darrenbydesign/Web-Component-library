import { ManagedAttributes } from '../../../managed-attributes';
import { LitElement, html } from 'lit';
import { customElement } from 'lit/decorators.js';

import { makeStyles, sharedStyles, tokenStyles } from '../../../styles/style-utils';
import cssText from './lw-tab.css?raw';
import type { LwTabItem } from '../lw-tab-item/lw-tab-item';
import type { LwTabPanel } from '../lw-tab-panel/lw-tab-panel';

@customElement('lw-tab')
export class LwTab extends LitElement {
  static styles = [tokenStyles, sharedStyles, makeStyles(cssText)];
  private static nextId = 0;
  private readonly baseId = `lw-tab-${++LwTab.nextId}`;

  private readonly relationships = new ManagedAttributes();
  private nextTabId = 0;
  private readonly observer = new MutationObserver(records => {
    if (records.some(({ target }) => target === this || target.parentNode === this)) this.handleSlotChange();
  });

  connectedCallback() {
    super.connectedCallback();
    this.observer.observe(this, {
      childList: true, subtree: true, attributes: true, attributeFilter: ['disabled', 'panel', 'name', 'id']
    });
    if (this.hasUpdated) this.handleSlotChange();
    this.addEventListener('click', this.handleClick);
    this.addEventListener('keydown', this.handleKeyDown);
  }

  disconnectedCallback() {
    this.observer.disconnect();
    this.relationships.clear();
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
    if (!this.isConnected) return;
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

    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.selectTab(current);
      return;
    }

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
    if (tab.disabled || !this.tabs.includes(tab)) return;
    const panelName = tab.panel || tab.getAttribute('aria-controls') || '';
    this.syncRelationships();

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
    const selectedTab = tabs.find(tab => tab.selected && !tab.disabled) ?? tabs.find(tab => !tab.disabled);
    if (selectedTab) {
      this.selectTab(selectedTab);
      return;
    }
    this.syncRelationships();
    for (const tab of tabs) tab.selected = false;
    for (const panel of this.panels) panel.selected = false;
  }

  private syncRelationships() {
    this.relationships.clear();
    const panels = this.panels;
    for (const tab of this.tabs) {
      if (!tab.id) tab.id = this.baseId + '-tab-' + ++this.nextTabId;
      const panel = panels.find(candidate => candidate.name === tab.panel);
      if (!panel) continue;
      if (!panel.id) panel.id = panel.name || this.baseId + '-panel-' + ++this.nextTabId;
      this.relationships.set(tab, 'aria-controls', panel.id);
      this.relationships.set(panel, 'aria-labelledby', tab.id);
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
