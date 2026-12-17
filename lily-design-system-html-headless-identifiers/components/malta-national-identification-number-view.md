# MaltaNationalIdentificationNumberView

A read-only display of Malta's Malta National Identification Number.

- HTML tag: `<span>`
- CSS class: `malta-national-identification-number-view`

## Usage

```html
<span class="malta-national-identification-number-view">value-here</span>
```

## Markup

The markup to copy, as the package ships it.

```html
<span class="malta-national-identification-number-view"
  ><span class="screen-reader-span">Malta National Identification Number&nbsp;</span></span
>
```

## Keyboard

None (passive element)

## Accessibility

a visible caption names the value, or the screen-reader-span does. A plain span cannot take aria-label

## Format

8 characters: 7 digits and a letter (A, B, G, H, L, M, P, or Z) that encodes geographic origin and registration era
