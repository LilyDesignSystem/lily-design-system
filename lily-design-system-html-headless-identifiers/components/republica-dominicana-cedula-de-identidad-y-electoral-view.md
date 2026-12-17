# RepublicaDominicanaCedulaDeIdentidadYElectoralView

A read-only display of the Dominican Republic's Cédula de Identidad y Electoral.

- HTML tag: `<span>`
- CSS class: `republica-dominicana-cedula-de-identidad-y-electoral-view`

## Usage

```html
<span class="republica-dominicana-cedula-de-identidad-y-electoral-view">value-here</span>
```

## Markup

The markup to copy, as the package ships it.

```html
<span class="republica-dominicana-cedula-de-identidad-y-electoral-view"
  ><span class="screen-reader-span">Cédula de Identidad y Electoral&nbsp;</span></span
>
```

## Keyboard

None (passive element)

## Accessibility

a visible caption names the value, or the screen-reader-span does. A plain span cannot take aria-label

## Format

Eleven digits, usually written 3-7-1 (001-1391820-5): a three-digit issuing office, a seven-digit sequence and a check digit computed with the Luhn algorithm over all eleven digits. A few early numbers fail the check and are still valid, so treat a Luhn failure as a warning, not a rejection.
