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

Thirteen digits, written 4-5-4 on the DPI card: eight assigned in sequence, one check digit, then two for the department and two for the municipality of birth (RENAP). RENAP does not publish the check-digit formula; open-source validators use weights 2 to 9 over the first eight digits, modulo 11, but that is not confirmed by the registry.
