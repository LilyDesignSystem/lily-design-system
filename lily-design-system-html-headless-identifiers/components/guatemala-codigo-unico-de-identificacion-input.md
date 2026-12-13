# GuatemalaCodigoUnicoDeIdentificacionInput

An input for entering Guatemala's Código Único de Identificación (CUI).

- HTML tag: `<input>`
- CSS class: `guatemala-codigo-unico-de-identificacion-input`

## Usage

```html
<input
  class="guatemala-codigo-unico-de-identificacion-input"
  type="text"
  aria-label="Código Único de Identificación (CUI)"
  autocomplete="off"
/>
```

## Markup

The markup to copy, as the package ships it.

```html
<input
  class="guatemala-codigo-unico-de-identificacion-input"
  type="text"
  aria-label="Código Único de Identificación (CUI)"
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
