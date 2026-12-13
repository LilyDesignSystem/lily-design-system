# TableFoot

The footer section of a Table, rendered as a `<tfoot>` element. Contains TableRow elements with summary or footer cells.

## Props

- `class` — string, optional. CSS class name.
- `children` — JSX.Element, required. TableRow elements with footer cells.
- `...restProps` — additional HTML attributes spread onto the `<tfoot>`.

## Usage

```tsx
<TableFoot>
  <TableRow>
    <TableTD colSpan={2}>Total: 2 users</TableTD>
  </TableRow>
</TableFoot>
```

## Keyboard

- None — tables are non-interactive; consumers add interaction at the table level if needed.

## Accessibility

- `<tfoot>` provides native table-section semantics

## References

- HTML tfoot element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/tfoot
