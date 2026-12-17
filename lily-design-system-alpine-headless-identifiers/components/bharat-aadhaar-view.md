# BharatAadhaarView

A read-only display of India's Aadhaar number.

- HTML tag: `<span>`
- CSS class: `bharat-aadhaar-view`

## Markup

The markup to copy, as the package ships it.

```html
<span class="bharat-aadhaar-view"
  ><span class="screen-reader-span">Aadhaar (आधार)&nbsp;</span></span
>
```

## Keyboard

None (passive element)

## Accessibility

a visible caption names the value, or the screen-reader-span does. A plain span cannot take aria-label

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
