# Masonry

A headless masonry-style layout container that arranges children into a configurable number of columns using the CSS columns model. Children with variable heights flow into columns automatically. Consumer CSS should set `break-inside: avoid` on direct children to keep items from splitting across columns.

## Props

- `class` — string, optional. CSS class name.
- `columns` — number, default 3. Number of columns.
- `gap` — string, default "1rem". Column gap CSS value.
- `children` — JSX.Element, required. Items to lay out.
- `...restProps` — additional HTML attributes spread onto the `<div>`.

## Usage

```tsx
<Masonry
  columns={3}
  gap="1rem"
>
  …
</Masonry>
```

```tsx
<Masonry columns={4}>
  {photos.map((p) => (
    <img
      src={p.url}
      alt={p.alt}
    />
  ))}
</Masonry>
```

## Keyboard

- None — layout container.

## Accessibility

- Purely structural; no ARIA role

## Internationalization

- No user-facing strings

## References

- CSS columns: https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_columns
