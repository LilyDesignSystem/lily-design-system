# LuxembourgMatriculeView

A read-only display of Luxembourg's Numero d'Identification Nationale (Matricule).

- HTML tag: `<span>`
- CSS class: `luxembourg-matricule-view`

## Markup

The markup to copy, as the package ships it.

```html
<span class="luxembourg-matricule-view"
  ><span class="screen-reader-span">Numéro d'Identification Nationale (Matricule)&nbsp;</span></span
>
```

## Keyboard

None (passive element)

## Accessibility

a visible caption names the value, or the screen-reader-span does. A plain span cannot take aria-label

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
