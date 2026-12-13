# TurkiyeTcKimlikNumarasiInput

An input for entering Turkey's T.C. Kimlik Numarasi.

- HTML tag: `<input>`
- CSS class: `turkiye-tc-kimlik-numarasi-input`

## Usage

```html
<input
  class="turkiye-tc-kimlik-numarasi-input"
  type="text"
  aria-label="T.C. Kimlik Numarası"
  autocomplete="off"
/>
```

## Markup

The markup to copy, as the package ships it.

```html
<input
  class="turkiye-tc-kimlik-numarasi-input"
  type="text"
  aria-label="T.C. Kimlik Numarası"
  autocomplete="off"
  spellcheck="false"
/>
```

## Keyboard

Tab to focus, standard input keyboard interactions

## Accessibility

Implicit input role, aria-label for accessible name

## Format

Eleven digits; digits 10-11 are computed check digits, the last always even.
