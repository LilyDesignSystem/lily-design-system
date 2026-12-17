# Grid

A CSS grid layout container with configurable columns and gap.

- HTML tag: `<div>`
- CSS class: `grid`

## Usage

```html
<div
  class="grid"
  data-columns="12"
  style="display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 1rem;"
>
  ...
</div>
```

## Markup

The markup to copy, as the package ships it.

```html
<div
  class="grid"
  data-columns="12"
  style="display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 1rem;"
>
  <!-- Consumer provides grid items -->
</div>
```

## Without a style attribute

Under a Content Security Policy whose `style-src` has no `'unsafe-inline'`, a `style` attribute is dropped. Leave it out and
write the layout as `data-*` for your own stylesheet (the `inlineStyle` false of the other catalogs, tasks.md P96-T28):

```html
<div
  class="grid"
  data-columns="cards"
  data-gap="md"
>
  …
</div>
```

with rules such as `.grid[data-columns="cards"] { display: grid; grid-template-columns: minmax(0, 1fr); }` and
`.grid[data-gap="md"] { gap: var(--theme-space-md); }`. Recipe: `recipes/grid/without-style-attribute.html`.

## Keyboard

None (passive element)

## Accessibility

None — purely structural layout container

## Behavior

Inline style applies display: grid with grid-template-columns and gap. By default uses repeat(12, minmax(0, 1fr)) for a 12-column grid. Consumers may set data-columns to a number (12) or a custom string (e.g. "1fr 2fr 1fr") which is then used as-is.

## Fluid mode

for as many columns as fit, each at least W wide, use grid-template-columns: repeat(auto-fit, minmax(min(W, 100%), 1fr)); and data-min-column-width="W" (e.g. 12rem). It replaces the column count.

## Fluid usage

`<div class="grid" data-columns="12" data-min-column-width="12rem" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(12rem, 100%), 1fr)); gap: 1rem;">` ... `</div>`
