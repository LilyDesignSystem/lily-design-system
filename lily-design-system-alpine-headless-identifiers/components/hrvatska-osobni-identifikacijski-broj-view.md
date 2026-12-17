# HrvatskaOsobniIdentifikacijskiBrojView

A read-only display of Croatia's Osobni identifikacijski broj (OIB).

- HTML tag: `<span>`
- CSS class: `hrvatska-osobni-identifikacijski-broj-view`

## Markup

The markup to copy, as the package ships it.

```html
<span class="hrvatska-osobni-identifikacijski-broj-view"
  ><span class="screen-reader-span">Personal Identification Number&nbsp;</span></span
>
```

## Keyboard

None (passive element)

## Accessibility

a visible caption names the value, or the screen-reader-span does. A plain span cannot take aria-label

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
