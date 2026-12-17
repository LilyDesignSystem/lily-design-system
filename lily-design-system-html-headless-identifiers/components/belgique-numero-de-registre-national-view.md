# BelgiqueNumeroDeRegistreNationalView

A read-only display of Belgium's Numéro de Registre National / Rijksregisternummer (NRN).

- HTML tag: `<span>`
- CSS class: `belgique-numero-de-registre-national-view`

## Usage

```html
<span class="belgique-numero-de-registre-national-view">value-here</span>
```

## Markup

The markup to copy, as the package ships it.

```html
<span class="belgique-numero-de-registre-national-view"
  ><span class="screen-reader-span">National Register Number&nbsp;</span></span
>
```

## Keyboard

None (passive element)

## Accessibility

a visible caption names the value, or the screen-reader-span does. A plain span cannot take aria-label

## Format

11 digits where the first 6 are the date of birth (YYMMDD), the next 3 are an ordering number (uneven for men, even for women) and the last 2 a check digit
