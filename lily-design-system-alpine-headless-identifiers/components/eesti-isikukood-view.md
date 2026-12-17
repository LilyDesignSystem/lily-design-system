# EestiIsikukoodView

A read-only display of Estonia's Isikukood (IK).

- HTML tag: `<span>`
- CSS class: `eesti-isikukood-view`

## Markup

The markup to copy, as the package ships it.

```html
<span class="eesti-isikukood-view"
  ><span class="screen-reader-span">Personal Identification Code&nbsp;</span></span
>
```

## Keyboard

None (passive element)

## Accessibility

a visible caption names the value, or the screen-reader-span does. A plain span cannot take aria-label

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
