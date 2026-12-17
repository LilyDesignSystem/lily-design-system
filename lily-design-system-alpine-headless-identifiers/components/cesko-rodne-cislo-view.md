# CeskoRodneCisloView

A read-only display of Czech Republic's Rodné číslo (RČ).

- HTML tag: `<span>`
- CSS class: `cesko-rodne-cislo-view`

## Markup

The markup to copy, as the package ships it.

```html
<span class="cesko-rodne-cislo-view"
  ><span class="screen-reader-span">Czech Personal Number&nbsp;</span></span
>
```

## Keyboard

None (passive element)

## Accessibility

a visible caption names the value, or the screen-reader-span does. A plain span cannot take aria-label

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
