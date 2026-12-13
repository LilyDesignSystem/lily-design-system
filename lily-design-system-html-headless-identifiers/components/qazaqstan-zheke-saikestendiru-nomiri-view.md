# QazaqstanZhekeSaikestendiruNomiriView

A read-only display of Kazakhstan's Individual Identification Number (IIN).

- HTML tag: `<span>`
- CSS class: `qazaqstan-zheke-saikestendiru-nomiri-view`

## Usage

```html
<span class="qazaqstan-zheke-saikestendiru-nomiri-view">value-here</span>
```

## Markup

The markup to copy, as the package ships it.

```html
<span class="qazaqstan-zheke-saikestendiru-nomiri-view"
  ><span class="screen-reader-span">Individual Identification Number (IIN) </span></span
>
```

## Keyboard

None (passive element)

## Accessibility

a visible caption names the value, or the screen-reader-span does. A plain span cannot take aria-label

## Format

7-8 digits plus a Modulus-11 check character (0-9 or K).
