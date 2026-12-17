# NihonKojinBangoView

A read-only display of Japan's Individual Number (My Number).

- HTML tag: `<span>`
- CSS class: `nihon-kojin-bango-view`

## Markup

The markup to copy, as the package ships it.

```html
<span class="nihon-kojin-bango-view"
  ><span class="screen-reader-span">Individual Number / My Number (マイナンバー)&nbsp;</span></span
>
```

## Keyboard

None (passive element)

## Accessibility

a visible caption names the value, or the screen-reader-span does. A plain span cannot take aria-label

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
