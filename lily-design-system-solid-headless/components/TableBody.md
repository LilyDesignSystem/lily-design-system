# TableBody

The body section of a Table, rendered as a `<tbody>` element. Contains TableRow elements with data cells.

## Props

- `class` — string, optional. CSS class name.
- `children` — JSX.Element, required. TableRow elements with data cells.
- `...restProps` — additional HTML attributes spread onto the `<tbody>`.

## Usage

```tsx
<TableBody>
  <TableRow>
    <TableTD>Alice</TableTD>
    <TableTD>alice@example.com</TableTD>
  </TableRow>
</TableBody>
```

## Keyboard

- None — tables are non-interactive; consumers add interaction at the table level if needed.

## Accessibility

- `<tbody>` provides native table-section semantics

## References

- HTML tbody element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/tbody
