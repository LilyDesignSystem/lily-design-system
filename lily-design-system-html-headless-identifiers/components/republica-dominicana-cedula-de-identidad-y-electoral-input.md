# RepublicaDominicanaCedulaDeIdentidadYElectoralInput

An input for entering the Dominican Republic's Cédula de Identidad y Electoral.

- HTML tag: `<input>`
- CSS class: `republica-dominicana-cedula-de-identidad-y-electoral-input`

## Usage

```html
<input
  class="republica-dominicana-cedula-de-identidad-y-electoral-input"
  type="text"
  aria-label="Cédula de Identidad y Electoral"
  autocomplete="off"
/>
```

## Markup

The markup to copy, as the package ships it.

```html
<input
  class="republica-dominicana-cedula-de-identidad-y-electoral-input"
  type="text"
  aria-label="Cédula de Identidad y Electoral"
  autocomplete="off"
  spellcheck="false"
/>
```

## Keyboard

Tab to focus, standard input keyboard interactions

## Accessibility

Implicit input role, aria-label for accessible name

## Format

Eleven digits, usually written 3-7-1 (001-1391820-5): a three-digit issuing office, a seven-digit sequence and a check digit computed with the Luhn algorithm over all eleven digits. A few early numbers fail the check and are still valid, so treat a Luhn failure as a warning, not a rejection.
