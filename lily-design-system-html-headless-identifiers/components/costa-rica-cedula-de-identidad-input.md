# CostaRicaCedulaDeIdentidadInput

An input for entering Costa Rica's Cédula de Identidad.

- HTML tag: `<input>`
- CSS class: `costa-rica-cedula-de-identidad-input`

## Usage

```html
<input
  class="costa-rica-cedula-de-identidad-input"
  type="text"
  aria-label="Cédula de Identidad"
  autocomplete="off"
/>
```

## Markup

The markup to copy, as the package ships it.

```html
<input
  class="costa-rica-cedula-de-identidad-input"
  type="text"
  aria-label="Cédula de Identidad"
  autocomplete="off"
  spellcheck="false"
/>
```

## Keyboard

Tab to focus, standard input keyboard interactions

## Accessibility

Implicit input role, aria-label for accessible name

## Format

A province digit, a volume (tomo) of up to four digits and an entry (asiento) of up to four digits, written P-TTTT-AAAA (1-0613-0584) and often stored as nine or ten digits with the leading zeroes padded. It has no check digit, so only the parts and their lengths can be checked.
