# SverigePersonnummerView

A read-only display of Sweden's Personnummer.

- HTML tag: `<span>`
- CSS class: `sverige-personnummer-view`

## Usage

```html
<span class="sverige-personnummer-view">value-here</span>
```

## Markup

The markup to copy, as the package ships it.

```html
<span class="sverige-personnummer-view"
  ><span class="screen-reader-span">Personal Identity Number&nbsp;</span></span
>
```

## Keyboard

None (passive element)

## Accessibility

a visible caption names the value, or the screen-reader-span does. A plain span cannot take aria-label

## Format

12 digits in the format CCYYMMDDZZZQ: CCYYMMDD is the date of birth, ZZZ a serial (odd male, even female), and Q a Luhn check digit
