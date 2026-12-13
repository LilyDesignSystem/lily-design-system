# TimePickerInput

An input with a dropdown for picking a time.

- HTML tag: `<input>`
- CSS class: `time-picker-input`

## Markup

The markup to copy, as the package ships it.

```html
<input
  class="time-picker-input"
  type="time"
  aria-label=""
  x-data="{ value: '' }"
  x-model="value"
  :data-value="value"
/>
```

## Keyboard

native time field: arrows change and move between segments

## Accessibility

aria-label names the input; the native time input already carries its semantics

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
