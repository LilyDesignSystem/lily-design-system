# AustraliaIndividualHealthcareIdentifierView

A read-only display of Australia's Individual Healthcare Identifier (IHI).

- HTML tag: `<span>`
- CSS class: `australia-individual-healthcare-identifier-view`

## Markup

The markup to copy, as the package ships it.

```html
<span class="australia-individual-healthcare-identifier-view"
  ><span class="screen-reader-span">Individual Healthcare Identifier&nbsp;</span></span
>
```

## Keyboard

None (passive element)

## Accessibility

a visible caption names the value, or the screen-reader-span does. A plain span cannot take aria-label

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
