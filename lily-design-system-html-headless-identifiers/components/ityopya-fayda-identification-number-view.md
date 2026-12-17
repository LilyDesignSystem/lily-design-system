# ItyopyaFaydaIdentificationNumberView

A read-only display of Ethiopia's Fayda Identification Number (FIN).

- HTML tag: `<span>`
- CSS class: `ityopya-fayda-identification-number-view`

## Usage

```html
<span class="ityopya-fayda-identification-number-view">value-here</span>
```

## Markup

The markup to copy, as the package ships it.

```html
<span class="ityopya-fayda-identification-number-view"
  ><span class="screen-reader-span">Fayda Identification Number (FIN)&nbsp;</span></span
>
```

## Keyboard

None (passive element)

## Accessibility

a visible caption names the value, or the screen-reader-span does. A plain span cannot take aria-label

## Format

Twelve digits issued by the National ID Program (NIDP). The number encodes no personal attributes and no check-digit algorithm is published, so only the length and digits can be checked. Do not confuse it with the six-digit Fayda alternative number used to link bank accounts.
