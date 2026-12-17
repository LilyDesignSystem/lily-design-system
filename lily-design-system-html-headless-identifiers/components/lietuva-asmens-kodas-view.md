# LietuvaAsmensKodasView

A read-only display of Lithuania's Asmens kodas.

- HTML tag: `<span>`
- CSS class: `lietuva-asmens-kodas-view`

## Usage

```html
<span class="lietuva-asmens-kodas-view">value-here</span>
```

## Markup

The markup to copy, as the package ships it.

```html
<span class="lietuva-asmens-kodas-view"
  ><span class="screen-reader-span">Personal Code&nbsp;</span></span
>
```

## Keyboard

None (passive element)

## Accessibility

a visible caption names the value, or the screen-reader-span does. A plain span cannot take aria-label

## Format

11 digits in the format GYYMMDDNNNC: G encodes sex and century (4 or 6 women, 3 or 5 men), YYMMDD is the date of birth, NNN is a serial, C is the check digit
