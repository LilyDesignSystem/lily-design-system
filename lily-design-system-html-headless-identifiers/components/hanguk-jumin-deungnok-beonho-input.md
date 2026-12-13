# HangukJuminDeungnokBeonhoInput

An input for entering South Korea's Resident Registration Number (주민등록번호).

- HTML tag: `<input>`
- CSS class: `hanguk-jumin-deungnok-beonho-input`

## Usage

```html
<input
  class="hanguk-jumin-deungnok-beonho-input"
  type="text"
  aria-label="Resident Registration Number (주민등록번호)"
  autocomplete="off"
/>
```

## Markup

The markup to copy, as the package ships it.

```html
<input
  class="hanguk-jumin-deungnok-beonho-input"
  type="text"
  aria-label="Resident Registration Number (주민등록번호)"
  autocomplete="off"
  spellcheck="false"
/>
```

## Keyboard

Tab to focus, standard input keyboard interactions

## Accessibility

Implicit input role, aria-label for accessible name

## Format

Thirteen digits, displayed as NNNNNN-NNNNNNN. The first six digits encode date of birth (YYMMDD); the seventh digit encodes sex and birth century; digits eight through eleven encode place of registration; the twelfth is a sequence number; the thirteenth is a Modulus-11 check digit over the preceding twelve.
