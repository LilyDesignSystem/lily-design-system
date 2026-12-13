# KanbanTableTD

A single cell within a KanbanTableRow, rendered as a `<td>` with role="gridcell". Represents a task card or content area within a workflow column. Supports an optional accessible label for screen reader identification.

## Props

- `class` — string, optional. CSS class name.
- `active` — boolean, optional. Marks the cell as the roving tab stop.
- `label` — string, optional. Accessible name for the cell via aria-label.
- `children` — JSX.Element, optional. Cell content such as task cards or text.
- `...restProps` — additional HTML attributes spread onto the `<td>`.

## Usage

```tsx
<KanbanTableTD>Task content</KanbanTableTD>
<KanbanTableTD active label="Design task">...</KanbanTableTD>
```

```tsx
<KanbanTableRow>
  <KanbanTableTD label="Fix login bug">Fix login bug</KanbanTableTD>
  <KanbanTableTD />
  <KanbanTableTD />
</KanbanTableRow>
```

## Keyboard

- None built-in — keyboard navigation handled at the KanbanTable grid level.

## Accessibility

- role="gridcell" identifies the cell as part of a grid
- `active` is the roving tab stop only: it never sets aria-selected, because focus is not selection (a grid with real selection passes aria-selected itself)
- tabindex enables roving tabindex (0 when active, -1 otherwise)
- aria-label optionally provides an accessible name for the cell

## Internationalization

- Cell content comes through children prop; no hardcoded strings

## References

- WAI-ARIA Grid Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/grid/
