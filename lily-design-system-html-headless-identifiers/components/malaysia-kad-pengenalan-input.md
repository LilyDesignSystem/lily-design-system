# MalaysiaKadPengenalanInput

An input for entering Malaysia's MyKad Number (NRIC).

- HTML tag: `<input>`
- CSS class: `malaysia-kad-pengenalan-input`

## Usage

```html
<input
  class="malaysia-kad-pengenalan-input"
  type="text"
  aria-label="MyKad Number (NRIC)"
  autocomplete="off"
/>
```

## Markup

The markup to copy, as the package ships it.

```html
<input
  class="malaysia-kad-pengenalan-input"
  type="text"
  aria-label="MyKad Number (NRIC)"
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
