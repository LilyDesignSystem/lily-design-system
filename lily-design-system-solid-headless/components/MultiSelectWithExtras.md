# MultiSelectWithExtras

A wrapper `<div>` with optional before/after content around a native `<select multiple>`. The accessible name sits on the select, not the wrapper.

## Props

- `class` — string, optional. CSS class name (wrapper).
- `label` — string, required. aria-label on the `<select>`.
- `name`, `form` — strings, optional. The inner `<select>`'s submission name and owning form.
- `value` — string[], default []. Selected values; onChange receives the array.
- `size` — number, optional. Visible rows.
- `required, disabled` — standard form props (on the select).
- `before, after` — JSX.Element, optional. Content around the select.
- `children` — Option elements.
- `...restProps` — spread onto the wrapper `<div>`.

## Keyboard

- native `<select multiple>`.
