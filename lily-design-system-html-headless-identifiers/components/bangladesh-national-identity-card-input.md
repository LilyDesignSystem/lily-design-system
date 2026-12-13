# BangladeshNationalIdentityCardInput

An input for entering Bangladesh's National ID (NID) number.

- HTML tag: `<input>`
- CSS class: `bangladesh-national-identity-card-input`

## Usage

```html
<input
  class="bangladesh-national-identity-card-input"
  type="text"
  aria-label="National ID (NID) number"
  autocomplete="off"
/>
```

## Markup

The markup to copy, as the package ships it.

```html
<input
  class="bangladesh-national-identity-card-input"
  type="text"
  aria-label="National ID (NID) number"
  autocomplete="off"
  spellcheck="false"
/>
```

## Keyboard

Tab to focus, standard input keyboard interactions

## Accessibility

Implicit input role, aria-label for accessible name

## Format

Three lengths are in use: 13 digits on the older laminated cards, 17 digits (the 13-digit number with the four-digit year of birth in front) and 10 digits on the smart card since 2016, nine of them random and the last a check digit whose algorithm is not published. Accept all three lengths.
