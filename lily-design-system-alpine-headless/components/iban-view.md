# IbanView

A read-only display of an International Bank Account Number (IBAN).

- HTML tag: `<span>`
- CSS class: `iban-view`

## Markup

The markup to copy, as the package ships it.

```html
<span class="iban-view"><span class="screen-reader-span">IBAN&nbsp;</span></span>
```

## Keyboard

None (passive element)

## Accessibility

a visible caption names the value, or the screen-reader-span does. A plain span cannot take aria-label

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
