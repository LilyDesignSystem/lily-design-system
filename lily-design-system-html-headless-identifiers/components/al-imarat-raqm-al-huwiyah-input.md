# AlImaratRaqmAlHuwiyahInput

An input for entering the United Arab Emirates' Emirates ID number.

- HTML tag: `<input>`
- CSS class: `al-imarat-raqm-al-huwiyah-input`

## Usage

```html
<input
  class="al-imarat-raqm-al-huwiyah-input"
  type="text"
  aria-label="Emirates ID number"
  autocomplete="off"
/>
```

## Markup

The markup to copy, as the package ships it.

```html
<input
  class="al-imarat-raqm-al-huwiyah-input"
  type="text"
  aria-label="Emirates ID number"
  autocomplete="off"
  spellcheck="false"
/>
```

## Keyboard

Tab to focus, standard input keyboard interactions

## Accessibility

Implicit input role, aria-label for accessible name

## Format

Fifteen digits, written 784-YYYY-NNNNNNN-C: 784 (the country's ISO numeric code), four digits that are usually but not always the year of birth, a seven-digit serial and a check digit. Vendors document a Luhn check over the fifteen digits; the issuer does not publish it, so treat a failure as a warning.
