# PrathetThaiLekPrajamTuaPrachachonView

A read-only display of Thailand's National Identification Number.

- HTML tag: `<span>`
- CSS class: `prathet-thai-lek-prajam-tua-prachachon-view`

## Usage

```html
<span class="prathet-thai-lek-prajam-tua-prachachon-view">value-here</span>
```

## Markup

The markup to copy, as the package ships it.

```html
<span class="prathet-thai-lek-prajam-tua-prachachon-view"
  ><span class="screen-reader-span"
    >เลขประจำตัวประชาชน (Lek Prajam Tua Prachachon)&nbsp;</span
  ></span
>
```

## Keyboard

None (passive element)

## Accessibility

a visible caption names the value, or the screen-reader-span does. A plain span cannot take aria-label

## Format

Thirteen digits: category, office, serial, Modulus-11 check digit, disambiguators.
