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

## Without a style attribute

Under a Content Security Policy whose `style-src` has no `'unsafe-inline'`, a `style` attribute is dropped. Leave it out and
write the layout as `data-*` for your own stylesheet (the `inlineStyle` false of the other catalogs, tasks.md P96-T28):

```html
<div
  class="flex-stack"
  data-direction="row"
  data-gap="md"
  data-align="center"
  data-justify="space-between"
>
  …
</div>
```

with rules such as `.flex-stack { display: flex; }` and `.flex-stack[data-gap="md"] { gap: var(--theme-space-md); }`. Recipe:
`recipes/grid/without-style-attribute.html`.

## Keyboard

None (passive element)

## Accessibility

None — purely structural layout container

## Behavior

Inline style applies display: flex with consumer-controlled flex-direction and gap. Optional align-items and justify-content can be added by consumer. The data-direction attribute is exposed for consumer CSS hooks.
