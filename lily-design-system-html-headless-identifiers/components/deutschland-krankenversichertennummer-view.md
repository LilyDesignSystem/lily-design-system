# DeutschlandKrankenversichertennummerView

A read-only display of Germany's Krankenversichertennummer (KVNR).

- HTML tag: `<span>`
- CSS class: `deutschland-krankenversichertennummer-view`

## Usage

```html
<span class="deutschland-krankenversichertennummer-view">value-here</span>
```

## Markup

The markup to copy, as the package ships it.

```html
<span class="deutschland-krankenversichertennummer-view"
  ><span class="screen-reader-span">Health Insurance Number&nbsp;</span></span
>
```

## Keyboard

None (passive element)

## Accessibility

a visible caption names the value, or the screen-reader-span does. A plain span cannot take aria-label

## Format

a random capital letter followed by eight random digits and a Luhn check digit
