# PeruDocumentoNacionalDeIdentidadInput

An input for entering Peru's Documento Nacional de Identidad (DNI).

- HTML tag: `<input>`
- CSS class: `peru-documento-nacional-de-identidad-input`

## Usage

```html
<input
  class="peru-documento-nacional-de-identidad-input"
  type="text"
  aria-label="Documento Nacional de Identidad (DNI)"
  autocomplete="off"
/>
```

## Markup

The markup to copy, as the package ships it.

```html
<input
  class="peru-documento-nacional-de-identidad-input"
  type="text"
  aria-label="Documento Nacional de Identidad (DNI)"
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
