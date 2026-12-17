# RomaniaPasaportView

A read-only display of Romania's Paşaport.

- HTML tag: `<span>`
- CSS class: `romania-pasaport-view`

## Usage

```html
<span class="romania-pasaport-view">value-here</span>
```

## Markup

The markup to copy, as the package ships it.

```html
<span class="romania-pasaport-view"
  ><span class="screen-reader-span">Romanian Passport&nbsp;</span></span
>
```

## Keyboard

None (passive element)

## Accessibility

a visible caption names the value, or the screen-reader-span does. A plain span cannot take aria-label

## Format

8 characters: positions 1-2 [A-Z] and positions 3-8 [0-9]
