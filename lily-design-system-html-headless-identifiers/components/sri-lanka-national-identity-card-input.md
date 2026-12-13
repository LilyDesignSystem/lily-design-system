# SriLankaNationalIdentityCardInput

An input for entering Sri Lanka's National Identity Card (NIC) number.

- HTML tag: `<input>`
- CSS class: `sri-lanka-national-identity-card-input`

## Usage

```html
<input
  class="sri-lanka-national-identity-card-input"
  type="text"
  aria-label="National Identity Card (NIC) number"
  autocomplete="off"
/>
```

## Markup

The markup to copy, as the package ships it.

```html
<input
  class="sri-lanka-national-identity-card-input"
  type="text"
  aria-label="National Identity Card (NIC) number"
  autocomplete="off"
  spellcheck="false"
/>
```

## Keyboard

Tab to focus, standard input keyboard interactions

## Accessibility

Implicit input role, aria-label for accessible name

## Format

Two forms. Before 2016: nine digits and a letter, V or X (742192757V): the two-digit year of birth, the day of the year (with 500 added for women), a serial and a check digit. Since 2016: twelve digits (197419202757): the four-digit year of birth, the same day of the year, a four-digit serial and the check digit. The check-digit algorithm is not published.
