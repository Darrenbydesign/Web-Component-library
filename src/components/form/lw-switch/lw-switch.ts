import { html } from 'lit';
import { customElement } from 'lit/decorators.js';
import { ifDefined } from 'lit/directives/if-defined.js';

import { makeStyles } from '../../../styles/style-utils';
import { LwCheckbox } from '../lw-checkbox/lw-checkbox';
import cssText from './lw-switch.css?raw';

@customElement('lw-switch')
export class LwSwitch extends LwCheckbox {
  static styles = [...LwCheckbox.styles, makeStyles(cssText)];

  render() {
    return html`
      <label>
        <input
          class="switch"
          type="checkbox"
          role="switch"
          name=${ifDefined(this.name || undefined)}
          value=${this.value}
          .checked=${this.checked}
          aria-checked=${String(this.checked)}
          ?disabled=${this.disabled || this.formController.disabled}
          ?required=${this.required}
          @change=${this.handleChange}
        />
        <span><slot>${this.label}</slot></span>
      </label>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'lw-switch': LwSwitch;
  }
}
