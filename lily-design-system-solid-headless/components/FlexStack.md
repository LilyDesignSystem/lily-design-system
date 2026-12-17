# FlexStack

A headless flex layout container for vertical or horizontal stacking of children with a consistent gap. Accepts optional align-items and justify-content values for fine alignment.

## Props

- `class` — string, optional. CSS class name.
- `direction` — "row" | "column", default "column".
- `gap` — string, default "1rem". CSS gap value.
- `align` — string, optional. align-items value.
- `justify` — string, optional. justify-content value.
- `inlineStyle` — boolean, default true. `false` writes no `style` attribute; the layout is `data-direction`, `data-gap`, `data-align` and `data-justify` for your stylesheet, for a Content Security Policy without `'unsafe-inline'` styles (tasks.md P96-T28).
- `children` — JSX.Element, required. Items to stack.
- `...restProps` — additional HTML attributes spread onto the `<div>`.

## Usage

```tsx
<FlexStack
  direction="row"
  gap="0.5rem"
>
  …
</FlexStack>
```

```tsx
<FlexStack>
  <p>Vertically stacked items.</p>
  <p>With 1rem gap.</p>
</FlexStack>
```

```tsx
<FlexStack
  direction="row"
  gap="1rem"
  align="center"
  justify="space-between"
>
  <span>Left</span>
  <span>Right</span>
</FlexStack>
```

## Keyboard

- None — layout container.

## Accessibility

- Purely structural; no ARIA role

## Internationalization

- No user-facing strings

## References

- CSS Flexbox: https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_flexible_box_layout
