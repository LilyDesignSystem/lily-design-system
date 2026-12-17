# BulgariaEdinenGrazhdanskiNomerView

A read-only display of Bulgaria's Единен граждански номер / Edinen grazhdanski nomer (EGN).

- HTML tag: `<span>`
- CSS class: `bulgaria-edinen-grazhdanski-nomer-view`

## Markup

The markup to copy, as the package ships it.

```html
<span class="bulgaria-edinen-grazhdanski-nomer-view"
  ><span class="screen-reader-span">Uniform Civil Number&nbsp;</span></span
>
```

## Keyboard

None (passive element)

## Accessibility

a visible caption names the value, or the screen-reader-span does. A plain span cannot take aria-label

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
