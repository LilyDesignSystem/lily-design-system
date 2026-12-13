# OzbekistonJismoniyShaxsningShaxsiyIdentifikatsionRaqamiInput

An input for entering Uzbekistan's Personal identification number (JShShIR / PINFL).

- HTML tag: `<input>`
- CSS class: `ozbekiston-jismoniy-shaxsning-shaxsiy-identifikatsion-raqami-input`

## Usage

```html
<input
  class="ozbekiston-jismoniy-shaxsning-shaxsiy-identifikatsion-raqami-input"
  type="text"
  aria-label="Personal identification number (JShShIR / PINFL)"
  autocomplete="off"
/>
```

## Markup

The markup to copy, as the package ships it.

```html
<input
  class="ozbekiston-jismoniy-shaxsning-shaxsiy-identifikatsion-raqami-input"
  type="text"
  aria-label="Personal identification number (JShShIR / PINFL)"
  autocomplete="off"
  spellcheck="false"
/>
```

## Keyboard

Tab to focus, standard input keyboard interactions

## Accessibility

Implicit input role, aria-label for accessible name

## Format

Fourteen digits in five groups (Cabinet of Ministers Resolution No. 177 of 2022): a first digit from 1 to 6 for sex and century of birth, then groups for the date of birth and the issuing district, a three-digit sequence and a final check digit. The check-digit formula is not published, so check the length, the digits and the first digit's range.
