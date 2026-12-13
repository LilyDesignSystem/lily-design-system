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

A three-letter prefix (GHA for citizens), a hyphen, a run of digits and a hyphen before a final check character (GHA-123456789-1). Sources disagree on the length of the digit run (eight, nine or ten), and the National Identification Authority does not publish the check-character algorithm, so check the prefix and shape, not the checksum.
