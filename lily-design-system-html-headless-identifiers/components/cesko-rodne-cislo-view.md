# CeskoRodneCisloView

A read-only display of Czech Republic's Rodné číslo (RČ).

- HTML tag: `<span>`
- CSS class: `cesko-rodne-cislo-view`

## Usage

```html
<span class="cesko-rodne-cislo-view">value-here</span>
```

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

## Format

nine or ten digits in the format YYXXDD/SSSC where XX=MM for males and MM+50 for females; the ten-digit form ends in a check digit and is usually divisible by 11
