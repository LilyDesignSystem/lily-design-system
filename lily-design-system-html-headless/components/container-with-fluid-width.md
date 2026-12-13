# ContainerWithFluidWidth

A full-width content wrapper with horizontal padding.

- HTML tag: `<div>`
- CSS class: `container-with-fluid-width`

## Usage

```html
<div
  class="container-with-fluid-width"
  data-padding-inline="1rem"
  style="width: 100%; padding-inline: 1rem;"
>
  ...
</div>
```

## Markup

The markup to copy, as the package ships it.

```html
<div
  class="container-with-fluid-width"
  data-padding-inline="1rem"
  style="width: 100%; padding-inline: 1rem;"
>
  <!-- Consumer provides fluid-width content -->
</div>
```

## Keyboard

None (passive element)

## Accessibility

None — purely structural layout container

## Behavior

Inline style applies width: 100% so the container fills its parent, and padding-inline so content does not touch the viewport edges. The data-padding-inline attribute is exposed for consumer CSS hooks.
