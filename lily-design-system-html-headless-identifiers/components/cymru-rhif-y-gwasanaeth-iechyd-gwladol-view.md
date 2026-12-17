# CymruRhifYGwasanaethIechydGwladolView

A read-only display of Wales's Rhif y Gwasanaeth Iechyd Gwladol (Rhif GIG).

- HTML tag: `<span>`
- CSS class: `cymru-rhif-y-gwasanaeth-iechyd-gwladol-view`

## Usage

```html
<span class="cymru-rhif-y-gwasanaeth-iechyd-gwladol-view">value-here</span>
```

## Markup

The markup to copy, as the package ships it.

```html
<span class="cymru-rhif-y-gwasanaeth-iechyd-gwladol-view"
  ><span class="screen-reader-span">National Health Service Number&nbsp;</span></span
>
```

## Keyboard

None (passive element)

## Accessibility

a visible caption names the value, or the screen-reader-span does. A plain span cannot take aria-label

## Format

10 digits in 3-3-4 format with a Modulus-11 check digit (shared with England and the Isle of Man)
