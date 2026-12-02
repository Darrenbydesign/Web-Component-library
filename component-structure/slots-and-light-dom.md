# Slots and light-DOM use

## Purpose

Use this guide to design what content consumers place inside a component, which regions receive named slots, and when the component may inspect or transform slotted content.

## Consumer-owned light DOM

Meaningful content should remain authored by the consumer and visible in light DOM when practical. This includes:

- headings, labels, messages, and supporting text;
- links and their destinations;
- button names and action text;
- images, icons, and alternative text;
- list and navigation content;
- dialog content and actions;
- select options and option content;
- form-control accessible text.

This ownership keeps content inspectable, translatable, portable, and understandable even without knowing the component's internal template.

## Default and named slots

- Use the default slot for the component's primary content or primary action label.
- Add named slots for stable anatomical roles that the component must place or coordinate.
- Name slots by semantic or logical role: `heading`, `header`, `footer`, `media`, `actions`, `supporting-text`, `leading`, `trailing`, `label`, `message`, or `description`.
- Use logical names such as `leading` and `trailing`, not physical names such as `left` and `right`.
- Do not create a named slot for every possible wrapper. A slot becomes public API and should remain stable.

Examples:

- `lw-button` uses the default slot for its accessible label and named leading/trailing icon slots.
- Feedback surfaces use header, default content, and actions slots.
- `lw-dialog` uses a visible heading slot, default body content, a close slot, and an actions slot.
- Card and list families combine named anatomy subcomponents with default body content.
- `lw-form-group` composes a slotted label, control, and message rather than making field content properties of the control.

## Field-container composition

Form fields use a compositional field-container pattern:

- The input component owns its native control, value, validity, focus, disabled state, and form participation.
- `lw-form-group` owns layout and the label/message relationships that must cross a shadow boundary.
- The consumer owns visible field content as slotted siblings. A label or message may be an `lw-label`/`lw-message` component or an appropriate native element with `slot="label"`/`slot="message"`.
- Input components do not duplicate that content with `label` or `message` string properties or render internal field-content wrappers.

```html
<lw-form-group for="email">
  <label slot="label">Email</label>
  <lw-form-control id="email" name="email" type="email"></lw-form-control>
  <small slot="message">Use your work email.</small>
</lw-form-group>
```

This is also a separation-of-concerns rule: the control remains usable behavior, the group provides composition and communication, and the content remains consumer-authored.

## Accessible content

- Slotted visible text should supply the accessible name whenever possible.
- Icon-only buttons still receive consumer-authored text in the default slot; the consumer may visually hide it with an `sr-only` class.
- Do not replace consumer content with an accessibility-label property as the default design.
- Preserve native links, headings, buttons, options, and form content rather than converting their meaning into strings.
- When an internal native control cannot directly reference light-DOM text across a shadow boundary, derive the required internal label or description from the slotted source while keeping the source authoritative.

## Actions

- Actions remain consumer-owned controls, usually in an `actions` slot.
- Action regions default to logical-end alignment and wrap when necessary.
- The container may coordinate dismissal or return values through a small documented convention, such as dialog close data attributes, without manufacturing the action itself.
- Do not assume every action is an `lw-button`; accept the native or custom control appropriate to the slot contract when behavior permits.

## Inspecting and coordinating slotted nodes

Use `slotchange` or a scoped `MutationObserver` only when the component needs to:

- detect optional anatomy;
- establish label/description relationships;
- assign roles or slots to recognized direct children;
- coordinate selection, current, expanded, or open state;
- update layout based on the presence of a stable region.

Track component-managed attributes so removing or moving content does not erase consumer-authored values. Avoid deep mutation of arbitrary descendants.

## Native-control exceptions

Sometimes native content models prevent direct slotting into the internal native control. `lw-select` is one important exception: consumer-authored `<option>` and `<optgroup>` elements remain the light-DOM source, while the component mirrors them into its internal native `<select>` so focus, validation, form state, and customizable-select behavior remain native-backed. Editable autocomplete keeps a consumer-authored `<datalist>`—nested as light-DOM input or located elsewhere in the same tree—as its source; `lw-form-control` mirrors the referenced list internally because the shadow-root text input cannot resolve the consumer ID directly.

Treat mirroring or cloning as an exception that requires a native-content-model reason, synchronization tests, and clear source-of-truth behavior. Do not clone ordinary slotted content just to simplify styling.

## Styling slotted content

- `::slotted()` styles only direct assigned nodes. Design the slot contract with that limitation in mind.
- Let consumer semantic elements keep their native behavior and content ownership.
- Use a family subcomponent when deeper, repeatable anatomy needs library-owned styling.
- Use inherited tokens and custom properties to communicate styling context through nested light DOM.

## Avoid

- Hiding meaningful content in internal templates or string properties.
- Slot names based on a temporary visual position.
- Reordering that changes reading or focus order merely to achieve a visual layout.
- Cloning slotted content without a native-platform constraint.
- Styling contracts that depend on undocumented descendants inside a slot.
- A slot that accepts anything when the component actually requires a narrow semantic contract; document recognized direct children instead.

## Review questions

- Who owns the meaningful content and accessible name?
- Is each named slot a durable anatomical role?
- Does DOM order remain meaningful before visual styling?
- Is observation limited to the direct content the component truly coordinates?
- If content is mirrored, what platform constraint requires it and how is synchronization verified?
