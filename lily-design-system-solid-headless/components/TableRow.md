# TableRow

A single row in a Table, rendered as a `<tr>` element. Contains TableTH or TableTD cells.

## Props

- `class` — string, optional. CSS class name.
- `children` — JSX.Element, required. TableTH or TableTD cells.
- `...restProps` — additional HTML attributes spread onto the `<tr>`.

## Usage

```tsx
<TableRow>
  <TableTD>Alice</TableTD>
  <TableTD>alice@example.com</TableTD>
</TableRow>
```

## Keyboard

- None — tables are non-interactive; consumers add interaction at the table level if needed.

## Accessibility

- `<tr>` provides native table-section semantics

## References

- HTML tr element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/tr
