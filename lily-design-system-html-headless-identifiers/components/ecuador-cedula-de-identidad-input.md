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

7-8 digits plus a Modulus-11 check character (0-9 or K).
