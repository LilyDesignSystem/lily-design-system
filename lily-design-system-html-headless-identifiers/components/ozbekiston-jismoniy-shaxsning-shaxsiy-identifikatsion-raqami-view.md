# OzbekistonJismoniyShaxsningShaxsiyIdentifikatsionRaqamiView

A read-only display of Uzbekistan's Personal identification number (JShShIR / PINFL).

- HTML tag: `<span>`
- CSS class: `ozbekiston-jismoniy-shaxsning-shaxsiy-identifikatsion-raqami-view`

## Usage

```html
<span class="ozbekiston-jismoniy-shaxsning-shaxsiy-identifikatsion-raqami-view">value-here</span>
```

## Markup

The markup to copy, as the package ships it.

```html
<span class="ozbekiston-jismoniy-shaxsning-shaxsiy-identifikatsion-raqami-view"
  ><span class="screen-reader-span"
    >Personal identification number (JShShIR / PINFL)&nbsp;</span
  ></span
>
```

## Keyboard

None (passive element)

## Accessibility

a visible caption names the value, or the screen-reader-span does. A plain span cannot take aria-label

## Format

Fourteen digits in five groups (Cabinet of Ministers Resolution No. 177 of 2022): a first digit from 1 to 6 for sex and century of birth, then groups for the date of birth and the issuing district, a three-digit sequence and a final check digit. The check-digit formula is not published, so check the length, the digits and the first digit's range.
