# AngleSliderRangeInput

A range input for selecting an angle in degrees.

- HTML tag: `<input>`
- CSS class: `angle-slider-range-input`

## Markup

The markup to copy, as the package ships it.

```html
<input
  class="angle-slider-range-input"
  type="range"
  aria-label=""
  min="0"
  max="360"
  step="1"
  value="0"
  x-data="lilySlider()"
  x-bind="slider"
  :aria-valuetext="value + suffix"
/>
```

## Keyboard

Tab to focus, standard input keyboard interactions

## Accessibility

Give the input a visible label or an accessible name with `aria-label`.
Alpine keeps `aria-valuetext` in sync with the native angle, including after a form reset.
Pass a localized suffix such as `lilySlider(' degrees')` to replace the default degree symbol.

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
