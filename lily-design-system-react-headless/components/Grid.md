# Grid

A CSS grid layout container with a configurable column count or a custom `grid-template-columns` string. When the `columns` prop is a number, the component generates `repeat(N, minmax(0, 1fr))`. When it is a string, the string is used as-is for flexible track definitions.

## Implementation Notes

- Inline style applies `display: grid`, `grid-template-columns`, and `gap`
- `data-columns` attribute exposed for consumer CSS hooks
- `minColumnWidth` (CSS length), when set, generates `repeat(auto-fit, minmax(min(W, 100%), 1fr))` and wins over `columns`; `data-min-column-width` mirrors it
- Default columns value is `12`

## Props

- `columns`: `number | string` (default: `12`)
- `minColumnWidth`: string (optional) -- fluid mode: as many columns as fit, each at least this wide
- `gap`: string (default: `"1rem"`) -- CSS gap value
- `inlineStyle`: boolean (default: `true`) -- `false` writes no `style` attribute; the layout is `data-columns`, `data-min-column-width` and `data-gap` for your stylesheet, for a Content Security Policy without `'unsafe-inline'` styles (tasks.md P96-T28)
- `children`: ReactNode (required) -- grid items
- `...restProps`: Any additional HTML attributes passed to the `<div>`

## Usage

```tsx
<Grid columns={3}>
  <div>1</div>
  <div>2</div>
  <div>3</div>
</Grid>

<Grid columns="200px 1fr 200px" gap="2rem">
  <aside>Left</aside>
  <main>Center</main>
  <aside>Right</aside>
</Grid>
```

Fluid: `<Grid minColumnWidth="12rem">` collapses to one column in a 120px container
(the `min(W, 100%)` cap prevents overflow) and fills a wide one with 12rem-plus columns.

## Keyboard Interactions

- None -- passive layout container

## ARIA

- None -- transparent layout container; do not use `role="grid"` for non-interactive layouts
