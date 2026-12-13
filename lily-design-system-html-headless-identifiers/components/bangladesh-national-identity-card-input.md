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

7-8 digits plus a Modulus-11 check character (0-9 or K).
