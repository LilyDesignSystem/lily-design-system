# CostaRicaCedulaDeIdentidadView

A read-only display of Costa Rica's Cédula de Identidad.

- HTML tag: `<span>`
- CSS class: `costa-rica-cedula-de-identidad-view`

## Usage

```html
<span class="costa-rica-cedula-de-identidad-view">value-here</span>
```

## Markup

The markup to copy, as the package ships it.

```html
<span class="costa-rica-cedula-de-identidad-view"
  ><span class="screen-reader-span">Cédula de Identidad&nbsp;</span></span
>
```

## Keyboard

None (passive element)

## Accessibility

a visible caption names the value, or the screen-reader-span does. A plain span cannot take aria-label

## Format

A province digit, a volume (tomo) of up to four digits and an entry (asiento) of up to four digits, written P-TTTT-AAAA (1-0613-0584) and often stored as nine or ten digits with the leading zeroes padded. It has no check digit, so only the parts and their lengths can be checked.
