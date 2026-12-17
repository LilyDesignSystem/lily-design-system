# PolskaNumerIdentyfikacjiPodatkowejView

A read-only display of Poland's Numer Identyfikacji Podatkowej (NIP).

- HTML tag: `<span>`
- CSS class: `polska-numer-identyfikacji-podatkowej-view`

## Markup

The markup to copy, as the package ships it.

```html
<span class="polska-numer-identyfikacji-podatkowej-view"
  ><span class="screen-reader-span">Tax Identification Number&nbsp;</span></span
>
```

## Keyboard

None (passive element)

## Accessibility

a visible caption names the value, or the screen-reader-span does. A plain span cannot take aria-label

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
