# AustraliaTaxFileNumberView

A read-only display of Australia's Tax File Number (TFN).

- HTML tag: `<span>`
- CSS class: `australia-tax-file-number-view`

## Markup

The markup to copy, as the package ships it.

```html
<span class="australia-tax-file-number-view"
  ><span class="screen-reader-span">Tax File Number (TFN)&nbsp;</span></span
>
```

## Keyboard

None (passive element)

## Accessibility

a visible caption names the value, or the screen-reader-span does. A plain span cannot take aria-label

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
