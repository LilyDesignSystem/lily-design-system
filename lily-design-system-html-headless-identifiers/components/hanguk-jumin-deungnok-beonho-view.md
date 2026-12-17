# HangukJuminDeungnokBeonhoView

A read-only display of South Korea's Resident Registration Number (주민등록번호).

- HTML tag: `<span>`
- CSS class: `hanguk-jumin-deungnok-beonho-view`

## Usage

```html
<span class="hanguk-jumin-deungnok-beonho-view">value-here</span>
```

## Markup

The markup to copy, as the package ships it.

```html
<span class="hanguk-jumin-deungnok-beonho-view"
  ><span class="screen-reader-span">Resident Registration Number (주민등록번호)&nbsp;</span></span
>
```

## Keyboard

None (passive element)

## Accessibility

a visible caption names the value, or the screen-reader-span does. A plain span cannot take aria-label

## Format

Thirteen digits, displayed as NNNNNN-NNNNNNN. The first six digits encode date of birth (YYMMDD); the seventh digit encodes sex and birth century; digits eight through eleven encode place of registration; the twelfth is a sequence number; the thirteenth is a Modulus-11 check digit over the preceding twelve.
