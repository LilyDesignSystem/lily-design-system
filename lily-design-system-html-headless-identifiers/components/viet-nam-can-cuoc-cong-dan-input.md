# VietNamCanCuocCongDanInput

An input for entering Viet Nam's Citizen Identification Number (CCCD).

- HTML tag: `<input>`
- CSS class: `viet-nam-can-cuoc-cong-dan-input`

## Usage

```html
<input
  class="viet-nam-can-cuoc-cong-dan-input"
  type="text"
  aria-label="Citizen Identification Number (CCCD)"
  autocomplete="off"
/>
```

## Markup

The markup to copy, as the package ships it.

```html
<input
  class="viet-nam-can-cuoc-cong-dan-input"
  type="text"
  aria-label="Citizen Identification Number (CCCD)"
  autocomplete="off"
  spellcheck="false"
/>
```

## Keyboard

Tab to focus, standard input keyboard interactions

## Accessibility

Implicit input role, aria-label for accessible name

## Format

Twelve digits: a three-digit code for the province or country of registration, one digit for gender and century of birth (0 male and 1 female for the 1900s, 2 male and 3 female for the 2000s, and so on in pairs), the last two digits of the year of birth, and six random digits. There is no published check digit.
