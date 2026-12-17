# AlbaCommunityHealthIndexView

A read-only display of Scotland's Community Health Index (CHI).

- HTML tag: `<span>`
- CSS class: `alba-community-health-index-view`

## Usage

```html
<span class="alba-community-health-index-view">value-here</span>
```

## Markup

The markup to copy, as the package ships it.

```html
<span class="alba-community-health-index-view"
  ><span class="screen-reader-span">Community Health Index&nbsp;</span></span
>
```

## Keyboard

None (passive element)

## Accessibility

a visible caption names the value, or the screen-reader-span does. A plain span cannot take aria-label

## Format

10 digits encoding date of birth (DDMMYY) + two random digits + a sex digit (odd male, even female) + a Modulus-11 check digit
