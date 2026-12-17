# SuomiHenkilotunnusView

A read-only display of Finland's Henkilötunnus (HETU).

- HTML tag: `<span>`
- CSS class: `suomi-henkilotunnus-view`

## Usage

```html
<span class="suomi-henkilotunnus-view">value-here</span>
```

## Markup

The markup to copy, as the package ships it.

```html
<span class="suomi-henkilotunnus-view"
  ><span class="screen-reader-span">Personal Identity Code&nbsp;</span></span
>
```

## Keyboard

None (passive element)

## Accessibility

a visible caption names the value, or the screen-reader-span does. A plain span cannot take aria-label

## Format

11 characters in the format DDMMYYCZZZQ: DDMMYY is the date of birth, C is the century sign (+, -, or A), ZZZ is an individual number (odd male, even female), Q is the checksum
