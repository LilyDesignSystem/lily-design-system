# BharatAadhaarInput

An input for entering India's Aadhaar (आधार).

- HTML tag: `<input>`
- CSS class: `bharat-aadhaar-input`

## Usage

```html
<input
  class="bharat-aadhaar-input"
  type="text"
  aria-label="Aadhaar (आधार)"
  autocomplete="off"
/>
```

## Markup

The markup to copy, as the package ships it.

```html
<input
  class="bharat-aadhaar-input"
  type="text"
  aria-label="Aadhaar (आधार)"
  autocomplete="off"
  spellcheck="false"
/>
```

## Keyboard

Tab to focus, standard input keyboard interactions

## Accessibility

Implicit input role, aria-label for accessible name

## Format

Twelve digits, the first of which is never 0 or 1. The twelfth digit is a check digit computed with the Verhoeff algorithm, a checksum that detects every single-digit error and every adjacent-digit transposition. Issued by the Unique Identification Authority of India (UIDAI).
