# ContainerWithFixedWidth

A centered content wrapper with a fixed max-width breakpoint.

- HTML tag: `<div>`
- CSS class: `container-with-fixed-width`

## Usage

```html
<div
  class="container-with-fixed-width"
  data-max-width="1200px"
  style="max-width: 1200px; margin-inline: auto;"
>
  ...
</div>
```

## Markup

The markup to copy, as the package ships it.

```html
<div
  class="container-with-fixed-width"
  data-max-width="1200px"
  style="max-width: 1200px; margin-inline: auto;"
>
  <!-- Consumer provides centered content -->
</div>
```

## Keyboard

None (passive element)

## Accessibility

None — purely structural layout container

## Behavior

Inline style applies max-width and margin-inline: auto so the container is centered horizontally within its parent. The data-max-width attribute is exposed for consumer CSS hooks.
