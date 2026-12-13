# AsSaudiyahRaqmAlHuwiyahAlWataniyahInput

An input for entering Saudi Arabia's National Identification Number.

- HTML tag: `<input>`
- CSS class: `as-saudiyah-raqm-al-huwiyah-al-wataniyah-input`

## Usage

```html
<input
  class="as-saudiyah-raqm-al-huwiyah-al-wataniyah-input"
  type="text"
  aria-label="National Identification Number"
  autocomplete="off"
/>
```

## Markup

The markup to copy, as the package ships it.

```html
<input
  class="as-saudiyah-raqm-al-huwiyah-al-wataniyah-input"
  type="text"
  aria-label="National Identification Number"
  autocomplete="off"
  spellcheck="false"
/>
```

## Keyboard

Tab to focus, standard input keyboard interactions

## Accessibility

Implicit input role, aria-label for accessible name

## Format

Ten digits. The first digit is 1 for a Saudi citizen and 2 for a resident (the iqama number), and the last digit is a check digit under the Luhn algorithm: counting from the right, every second digit is doubled (subtracting 9 when the result exceeds 9), and the total must be a multiple of 10.
