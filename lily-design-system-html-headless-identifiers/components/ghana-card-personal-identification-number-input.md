# GhanaCardPersonalIdentificationNumberInput

An input for entering Ghana's Ghana Card PIN.

- HTML tag: `<input>`
- CSS class: `ghana-card-personal-identification-number-input`

## Usage

```html
<input
  class="ghana-card-personal-identification-number-input"
  type="text"
  aria-label="Ghana Card PIN"
  autocomplete="off"
/>
```

## Markup

The markup to copy, as the package ships it.

```html
<input
  class="ghana-card-personal-identification-number-input"
  type="text"
  aria-label="Ghana Card PIN"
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
