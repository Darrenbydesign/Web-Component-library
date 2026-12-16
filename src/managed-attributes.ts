// A new coordinator can see a moved control before the old one's slotchange runs.
type RecordEntry = { owner: ManagedAttributes; original: string | null; value: string | null };
const attributes = new WeakMap<Element, Map<string, RecordEntry>>();

export class ManagedAttributes {
  private readonly elements = new Set<Element>();

  setDefault(element: Element, name: string, value: string) {
    const previous = attributes.get(element)?.get(name);
    if (!element.hasAttribute(name) || (previous && element.getAttribute(name) === previous.value)) {
      this.set(element, name, value);
    }
  }

  set(element: Element, name: string, value: string | null) {
    const entries = attributes.get(element) ?? new Map<string, RecordEntry>();
    const previous = entries.get(name);
    const current = element.getAttribute(name);
    const original = previous && current === previous.value ? previous.original : current;
    entries.set(name, { owner: this, original, value });
    attributes.set(element, entries);
    this.elements.add(element);
    if (current !== value) {
      if (value === null) element.removeAttribute(name);
      else element.setAttribute(name, value);
    }
  }

  release(element: Element) {
    const entries = attributes.get(element);
    if (entries) {
      for (const [name, entry] of entries) {
        if (entry.owner !== this) continue;
        entries.delete(name);
        if (element.getAttribute(name) !== entry.value) continue;
        if (entry.original === null) element.removeAttribute(name);
        else element.setAttribute(name, entry.original);
      }
    }
    this.elements.delete(element);
  }

  clear() {
    for (const element of this.elements) this.release(element);
  }
}
