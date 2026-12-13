# MalaysiaKadPengenalanInput

An input for entering Malaysia's MyKad Number (NRIC).

- HTML tag: `<input>`
- CSS class: `malaysia-kad-pengenalan-input`

## Usage

```html
<input
  class="malaysia-kad-pengenalan-input"
  type="text"
  aria-label="MyKad Number (NRIC)"
  autocomplete="off"
/>
```

## Markup

The markup to copy, as the package ships it.

```html
<input
  class="malaysia-kad-pengenalan-input"
  type="text"
  aria-label="MyKad Number (NRIC)"
  autocomplete="off"
  spellcheck="false"
/>
```

## Keyboard

Tab to focus, standard input keyboard interactions

## Accessibility

Implicit input role, aria-label for accessible name

## Format

Twelve digits, usually written YYMMDD-PB-NNNG: the date of birth (year, month, day), a two-digit code for the place of birth (a state or a country), and a four-digit serial whose last digit is odd for a male and even for a female. There is no check digit.
