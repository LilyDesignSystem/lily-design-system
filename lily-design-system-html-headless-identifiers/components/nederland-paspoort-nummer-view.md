# NederlandPaspoortNummerView

A read-only display of Netherlands's Paspoort Nummer.

- HTML tag: `<span>`
- CSS class: `nederland-paspoort-nummer-view`

## Usage

```html
<span class="nederland-paspoort-nummer-view">value-here</span>
```

## Markup

The markup to copy, as the package ships it.

```html
<span class="nederland-paspoort-nummer-view"
  ><span class="screen-reader-span">Dutch Passport Number&nbsp;</span></span
>
```

## Keyboard

None (passive element)

## Accessibility

a visible caption names the value, or the screen-reader-span does. A plain span cannot take aria-label

## Format

9 characters: positions 1-2 [A-Z] except 'O', positions 3-8 [A-Z 0-9] except 'O', position 9 [0-9]
