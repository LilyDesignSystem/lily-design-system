# IndonesiaNomorIndukKependudukanInput

An input for entering Indonesia's Nomor Induk Kependudukan (NIK).

- HTML tag: `<input>`
- CSS class: `indonesia-nomor-induk-kependudukan-input`

## Usage

```html
<input
  class="indonesia-nomor-induk-kependudukan-input"
  type="text"
  aria-label="Nomor Induk Kependudukan (NIK)"
  autocomplete="off"
/>
```

## Markup

The markup to copy, as the package ships it.

```html
<input
  class="indonesia-nomor-induk-kependudukan-input"
  type="text"
  aria-label="Nomor Induk Kependudukan (NIK)"
  autocomplete="off"
  spellcheck="false"
/>
```

## Keyboard

Tab to focus, standard input keyboard interactions

## Accessibility

Implicit input role, aria-label for accessible name

## Format

Sixteen digits: region, date of birth (+40 to day for females), serial. No check digit.
