# TableHead

The header section of a Table, rendered as a `<thead>` element. Contains TableRow elements with column header cells.

## Props

- `class` — string, optional. CSS class name.
- `children` — JSX.Element, required. TableRow elements with header cells.
- `...restProps` — additional HTML attributes spread onto the `<thead>`.

## Usage

```tsx
<TableHead>
  <TableRow>
    <TableTH>Name</TableTH>
    <TableTH>Email</TableTH>
  </TableRow>
</TableHead>
```

## Keyboard

- None — tables are non-interactive; consumers add interaction at the table level if needed.

## Accessibility

- `<thead>` provides structural header semantics for the table

## References

- HTML thead element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/thead
