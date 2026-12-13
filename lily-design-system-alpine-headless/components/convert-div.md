# ConvertDiv

A group that converts a value from one unit into another, such as dollars into euros or miles into kilometres.

- HTML tag: `<div>`
- CSS class: `convert-div`

## Markup

The markup to copy, as the package ships it.

```html
<div
  class="convert-div"
  role="group"
  aria-label="Currency converter"
>
  <!-- Consumer provides content -->
</div>
```

## Keyboard

none; not interactive, and any interactive children handle their own keys

## Accessibility

role="group" with aria-label for the accessible name

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
