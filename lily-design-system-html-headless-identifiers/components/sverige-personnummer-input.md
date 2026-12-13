# SverigePersonnummerInput

An input for entering Sweden's Personnummer.

- HTML tag: `<input>`
- CSS class: `sverige-personnummer-input`

## Usage

```html
<input
  class="sverige-personnummer-input"
  type="text"
  aria-label="Personal Identity Number"
  autocomplete="off"
/>
```

## Markup

The markup to copy, as the package ships it.

```html
<input
  class="sverige-personnummer-input"
  type="text"
  aria-label="Personal Identity Number"
  autocomplete="off"
  spellcheck="false"
/>
```

## Keyboard

Tab to focus, standard input keyboard interactions

## Accessibility

Implicit input role, aria-label for accessible name

## Format

12 digits in the format CCYYMMDDZZZQ: CCYYMMDD is the date of birth, ZZZ a serial (odd male, even female), and Q a Luhn check digit
