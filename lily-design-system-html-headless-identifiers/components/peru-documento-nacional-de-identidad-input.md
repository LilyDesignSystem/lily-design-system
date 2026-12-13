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

Eight digits, the Código Único de Identificación (CUI), often followed by a hyphen and a check character (10117410-2). The check character is a digit or a letter: multiply the eight digits by the weights 3, 2, 7, 6, 5, 4, 3, 2, sum them and take the remainder modulo 11, r; the digit is "65432110987"[r] and the letter "KJIHGFEDCBA"[r], and either is accepted.
