# OsterreichSozialversicherungsnummerView

A read-only display of Austria's Sozialversicherungsnummer (SVNR).

- HTML tag: `<span>`
- CSS class: `osterreich-sozialversicherungsnummer-view`

## Markup

The markup to copy, as the package ships it.

```html
<span class="osterreich-sozialversicherungsnummer-view"
  ><span class="screen-reader-span">Sozialversicherungsnummer (SVNR)&nbsp;</span></span
>
```

## Keyboard

None (passive element)

## Accessibility

a visible caption names the value, or the screen-reader-span does. A plain span cannot take aria-label

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
