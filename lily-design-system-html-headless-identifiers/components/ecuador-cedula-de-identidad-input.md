# EcuadorCedulaDeIdentidadInput

An input for entering Ecuador's Cedula de Identidad Number.

- HTML tag: `<input>`
- CSS class: `ecuador-cedula-de-identidad-input`

## Usage

```html
<input
  class="ecuador-cedula-de-identidad-input"
  type="text"
  aria-label="Cedula de Identidad Number"
  autocomplete="off"
/>
```

## Markup

The markup to copy, as the package ships it.

```html
<input
  class="ecuador-cedula-de-identidad-input"
  type="text"
  aria-label="Cedula de Identidad Number"
  autocomplete="off"
  spellcheck="false"
/>
```

## Keyboard

Tab to focus, standard input keyboard interactions

## Accessibility

Implicit input role, aria-label for accessible name

## Format

Ten digits: a two-digit province code (01 to 24, or 30 for those born abroad), a third digit below 6 for a natural person, six more digits, and a check digit. The first nine digits are multiplied alternately by 2 and 1 (starting with 2), subtracting 9 from any product above 9, and the check digit brings the sum to the next multiple of 10.
