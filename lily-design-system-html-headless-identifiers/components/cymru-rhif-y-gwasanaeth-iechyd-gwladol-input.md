# CymruRhifYGwasanaethIechydGwladolInput

An input for entering Wales's Rhif y Gwasanaeth Iechyd Gwladol (Rhif GIG).

- HTML tag: `<input>`
- CSS class: `cymru-rhif-y-gwasanaeth-iechyd-gwladol-input`

## Usage

```html
<input
  class="cymru-rhif-y-gwasanaeth-iechyd-gwladol-input"
  type="text"
  aria-label="National Health Service Number"
  autocomplete="off"
/>
```

## Markup

The markup to copy, as the package ships it.

```html
<input
  class="cymru-rhif-y-gwasanaeth-iechyd-gwladol-input"
  type="text"
  aria-label="National Health Service Number"
  autocomplete="off"
  spellcheck="false"
/>
```

## Keyboard

Tab to focus, standard input keyboard interactions

## Accessibility

Implicit input role, aria-label for accessible name

## Format

10 digits in 3-3-4 format with a Modulus-11 check digit (shared with England and the Isle of Man)
