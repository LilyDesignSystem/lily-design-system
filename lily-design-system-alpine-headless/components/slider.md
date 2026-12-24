# Slider

A draggable control for selecting a value along a track.

- HTML tag: `<input>`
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
  value="50"
  x-data="lilySlider()"
  x-bind="slider"
/>
```

## Keyboard

native range: arrows change by a step, Home/End jump, Page Up/Down change by more

## Accessibility

Give the native range an accessible name using a linked label or `aria-label`.
The `value` attribute sets the reset default. The `value` property in Alpine and `data-value` follow the current number, including after a form reset.

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
