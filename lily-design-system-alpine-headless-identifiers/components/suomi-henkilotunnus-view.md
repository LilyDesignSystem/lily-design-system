# SuomiHenkilotunnusView

A read-only display of Finland's Henkilötunnus (HETU).

- HTML tag: `<span>`
- CSS class: `suomi-henkilotunnus-view`

## Markup

The markup to copy, as the package ships it.

```html
<span class="suomi-henkilotunnus-view"
  ><span class="screen-reader-span">Personal Identity Code&nbsp;</span></span
>
```

## Keyboard

None (passive element)

## Accessibility

a visible caption names the value, or the screen-reader-span does. A plain span cannot take aria-label

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
