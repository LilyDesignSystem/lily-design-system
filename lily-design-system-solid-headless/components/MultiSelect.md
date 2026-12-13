# MultiSelect

A headless multiple-selection list wrapping the native `<select multiple>`. Native keyboard and pointer behaviour only; value is a string array.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Accessible name via aria-label.
- `value` — string[], default []. Selected option values; onChange receives the array.
- `size` — number, optional. Visible rows.
- `required, disabled` — standard form props.
- `children` — Option elements.
- `...restProps` — spread onto the `<select>`.

## Keyboard

- native `<select multiple>` (arrows, Shift/Ctrl+click, Space).

## Accessibility

- native listbox role; aria-label={label}.

## Internationalization

- label is consumer-supplied.
