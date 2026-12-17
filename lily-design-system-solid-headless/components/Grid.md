# Grid

A headless CSS grid layout container with a configurable column count or custom grid-template-columns string. When `columns` is a number, applies `repeat({columns}, minmax(0, 1fr))`; when it is a string, uses that string as-is for flexible track definitions.

## Props

- `class` — string, optional. CSS class name.
- `columns` — number | string, default 12.
- `minColumnWidth` — string, optional. CSS length; when set, template is repeat(auto-fit, minmax(min(<W>, 100%), 1fr)) and wins over `columns`.
- `gap` — string, default "1rem". CSS gap value.
- `inlineStyle` — boolean, default true. `false` writes no `style` attribute; the layout is `data-columns`, `data-min-column-width` and `data-gap` for your stylesheet, for a Content Security Policy without `'unsafe-inline'` styles (tasks.md P96-T28).
- `children` — JSX.Element, required. Grid items.
- `...restProps` — additional HTML attributes spread onto the `<div>`.

## Usage

```tsx
<Grid
  columns={3}
  gap="1rem"
>
  …
</Grid>
```

```tsx
<Grid columns={3}>
  <div>1</div>
  <div>2</div>
  <div>3</div>
</Grid>
```

```tsx
<Grid
  columns="200px 1fr 200px"
  gap="2rem"
>
  <aside>Left</aside>
  <main>Center</main>
  <aside>Right</aside>
</Grid>
```

## Keyboard

- None — layout container.

## Accessibility

- Purely structural; no ARIA role (use role="grid" only for interactive grids)

## Internationalization

- No user-facing strings

## References

- CSS Grid: https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_grid_layout
