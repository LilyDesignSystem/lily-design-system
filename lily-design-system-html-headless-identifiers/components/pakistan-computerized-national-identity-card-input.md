# PakistanComputerizedNationalIdentityCardInput

An input for entering Pakistan's Computerized National Identity Card Number (CNIC).

- HTML tag: `<input>`
- CSS class: `pakistan-computerized-national-identity-card-input`

## Usage

```html
<input
  class="pakistan-computerized-national-identity-card-input"
  type="text"
  aria-label="Computerized National Identity Card Number (CNIC)"
  autocomplete="off"
/>
```

## Markup

The markup to copy, as the package ships it.

```html
<input
  class="pakistan-computerized-national-identity-card-input"
  type="text"
  aria-label="Computerized National Identity Card Number (CNIC)"
  autocomplete="off"
  spellcheck="false"
/>
```

## Keyboard

Tab to focus, standard input keyboard interactions

## Accessibility

Implicit input role, aria-label for accessible name

## Format

Thirteen digits, written 12345-1234567-1: a five-digit locality code (province, division, district and tehsil), a seven-digit family number, and a final digit that is odd for a male and even for a female. There is no check digit.
