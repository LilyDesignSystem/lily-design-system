# NorgeFodselsnummerView

A read-only display of Norway's Fødselsnummer.

- HTML tag: `<span>`
- CSS class: `norge-fodselsnummer-view`

## Usage

```html
<span class="norge-fodselsnummer-view">value-here</span>
```

## Markup

The markup to copy, as the package ships it.

```html
<span class="norge-fodselsnummer-view"
  ><span class="screen-reader-span">Norwegian Birth Number&nbsp;</span></span
>
```

## Keyboard

None (passive element)

## Accessibility

a visible caption names the value, or the screen-reader-span does. A plain span cannot take aria-label

## Format

11 digits where the first 6 represent the date of birth (DDMMYY)
