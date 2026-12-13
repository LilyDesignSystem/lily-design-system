# Slider

A draggable control for selecting a value along a track.

- HTML tag: `<div>`
- CSS class: `slider`

## Markup

The markup to copy, as the package ships it.

```html
<input
  class="slider"
  type="range"
  min="0"
  max="100"
  aria-label=""
  x-data="{ value: 50 }"
  x-model.number="value"
  :data-value="value"
/>
```

## Keyboard

native range: arrows change by a step, Home/End jump, Page Up/Down change by more

## Accessibility

native input type=range named by aria-label; x-model keeps the number in data-value

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
