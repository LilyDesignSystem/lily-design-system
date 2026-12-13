# RedAmberGreenView

A read-only display of a red/amber/green status.

- HTML tag: `<span>`
- CSS class: `red-amber-green-view`

## Markup

The markup to copy, as the package ships it.

```html
<span
  class="red-amber-green-view"
  data-value="green"
>
  <!-- Consumer provides text content -->
</span>
```

## Keyboard

None (passive element)

## Accessibility

a visible caption names the value, or the screen-reader-span does. A plain span cannot take aria-label

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
