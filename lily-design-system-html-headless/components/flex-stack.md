# FlexStack

A flex layout container for vertical or horizontal stacking with consistent gap.

- HTML tag: `<div>`
- CSS class: `flex-stack`

## Usage

```html
<div
  class="flex-stack"
  data-direction="column"
  style="display: flex; flex-direction: column; gap: 1rem;"
>
  ...
</div>
```

## Markup

The markup to copy, as the package ships it.

```html
<div
  class="flex-stack"
  data-direction="column"
  style="display: flex; flex-direction: column; gap: 1rem;"
>
  <!-- Consumer provides stacked children -->
</div>
```

## Keyboard

None (passive element)

## Accessibility

None — purely structural layout container

## Behavior

Inline style applies display: flex with consumer-controlled flex-direction and gap. Optional align-items and justify-content can be added by consumer. The data-direction attribute is exposed for consumer CSS hooks.
