# ColombiaCedulaDeCiudadaniaInput

An input for entering Colombia's Cedula de Ciudadania Number.

- HTML tag: `<input>`
- CSS class: `colombia-cedula-de-ciudadania-input`

## Usage

```html
<input
  class="colombia-cedula-de-ciudadania-input"
  type="text"
  aria-label="Cedula de Ciudadania Number"
  autocomplete="off"
/>
```

## Markup

The markup to copy, as the package ships it.

```html
<input
  class="colombia-cedula-de-ciudadania-input"
  type="text"
  aria-label="Cedula de Ciudadania Number"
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
