# KanbanTableRow

A single row within a KanbanTable grid. Renders as a `<tr>` containing KanbanTableTD cells for each workflow column. Used inside KanbanTableHead, KanbanTableBody, or KanbanTableFoot.

## Props

- `class` — string, optional. CSS class name.
- `children` — JSX.Element, required. KanbanTableTD cells and header cells.
- `...restProps` — additional HTML attributes spread onto the `<tr>`.

## Usage

```tsx
<KanbanTableRow>
  <KanbanTableTD>Task</KanbanTableTD>
</KanbanTableRow>
```

```tsx
<KanbanTableRow>
  <KanbanTableTD>Task A</KanbanTableTD>
  <KanbanTableTD>Task B</KanbanTableTD>
  <KanbanTableTD>Task C</KanbanTableTD>
</KanbanTableRow>
```

## Keyboard

- None built-in — keyboard navigation handled at the KanbanTable grid level.

## Accessibility

- `<tr>` has implicit role="row" (no explicit role needed)

## Internationalization

- All cell content comes through children prop; no hardcoded strings

## References

- WAI-ARIA Grid Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/grid/
