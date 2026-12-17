export const redispatchNativeEvent = (host: HTMLElement, eventName: 'input' | 'change') => {
  host.dispatchEvent(new Event(eventName, { bubbles: true, composed: true }));
};

export const booleanFormValue = (checked: boolean, value: string) => (checked ? value || 'on' : null);

export const getElementInternals = (host: HTMLElement): ElementInternals => {
  if ('attachInternals' in host) {
    const internals = host.attachInternals();

    if (
      typeof internals.setFormValue === 'function' &&
      typeof internals.setValidity === 'function'
    ) {
      return internals;
    }
  }

  return {
    setFormValue: () => undefined,
    setValidity: () => undefined
  } as unknown as ElementInternals;
};

export class FormAssociatedController {
  readonly internals: ElementInternals;

  disabled = false;

  constructor(private host: HTMLElement & { requestUpdate(): void }) {
    this.internals = getElementInternals(host);
  }

  setValue(value: FormData | File | string | null, state?: FormData | File | string | null) {
    this.internals.setFormValue(value, state);
  }

  setValidity(control?: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement) {
    if (!control) return false;

    this.internals.setValidity(control.validity, control.validationMessage, control);
    return control.validity.valid;
  }

  setDisabled(disabled: boolean) {
    this.disabled = disabled;
    this.host.requestUpdate();
  }
}
