# SliderButton

A button with a slider that the user needs to slide to confirm.

- HTML tag: `<button>`
- CSS class: `slider-button`

## Markup

The markup to copy, as the package ships it.

```html
<button
  class="slider-button"
  aria-label=""
  x-data="lilySliderButton(10)"
  x-bind="button"
>
  <!-- Consumer provides the track and thumb; it hears lily:confirm -->
</button>
```

## Keyboard

ArrowRight/ArrowLeft move the slider by step (default 10), Home returns it to 0, End/Enter/Space complete it; reaching 100 dispatches lily:confirm

## Accessibility

role="slider" with aria-label, aria-valuenow (the position), aria-valuemin 0, aria-valuemax 100

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
