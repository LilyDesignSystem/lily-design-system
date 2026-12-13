# IconListItem

One item in an icon list with a leading icon slot.

- HTML tag: `<li>`
- CSS class: `icon-list-item`

## Usage

```html
<li class="icon-list-item">
  <span
    class="icon-list-item-icon"
    aria-hidden="true"
    >★</span
  >
  <span class="icon-list-item-text">Benefit description</span>
</li>
```

## Markup

The markup to copy, as the package ships it.

```html
<li class="icon-list-item">
  <span
    class="icon-list-item-icon"
    aria-hidden="true"
  >
    <!-- Consumer provides decorative icon content (svg, glyph, emoji) -->
  </span>
  <span class="icon-list-item-text">
    <!-- Consumer provides accessible text content -->
  </span>
</li>
```

## Keyboard

None (passive list item)

## Accessibility

- The leading icon span is decorative and uses aria-hidden="true"
- The text span carries the accessible content of the item
