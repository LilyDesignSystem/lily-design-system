# IslandKennitalaView

A read-only display of Iceland's Kennitala.

- HTML tag: `<span>`
- CSS class: `island-kennitala-view`

## Usage

```html
<span class="island-kennitala-view">value-here</span>
```

## Markup

The markup to copy, as the package ships it.

```html
<span class="island-kennitala-view"
  ><span class="screen-reader-span">Personal Identity Code&nbsp;</span></span
>
```

## Keyboard

None (passive element)

## Accessibility

a visible caption names the value, or the screen-reader-span does. A plain span cannot take aria-label

## Format

10 digits where the first 6 are the date of birth (DDMMYY)
