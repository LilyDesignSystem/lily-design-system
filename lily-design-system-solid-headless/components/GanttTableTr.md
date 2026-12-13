# GanttTableTr

A single row within a GanttTable grid. Renders as a `<tr>` containing GanttTableTD cells for each time period and task header cells. Used inside GanttTableThead, GanttTableTbody, or GanttTableTfoot.

## Props

- `class` — string, optional. CSS class name.
- `children` — JSX.Element, required. GanttTableTD cells and header cells for this row.
- `...restProps` — additional HTML attributes spread onto the `<tr>`.

## Usage

```tsx
<GanttTableTr>
  <th>Design</th>
  <GanttTableTD active>---</GanttTableTD>
  <GanttTableTD />
</GanttTableTr>
```

```tsx
<GanttTableTr>
  <th>Development</th>
  <GanttTableTD />
  <GanttTableTD active>---</GanttTableTD>
  <GanttTableTD active>---</GanttTableTD>
</GanttTableTr>
```

```tsx
<GanttTableTr>
  <th>Task</th>
  <th>Week 1</th>
  <th>Week 2</th>
  <th>Week 3</th>
</GanttTableTr>
```

## Keyboard

- None built-in — keyboard navigation is handled at the GanttTable grid level.

## Accessibility

- `<tr>` has implicit role="row" within the grid (no explicit role needed)

## Internationalization

- All cell content comes through children prop; no hardcoded strings

## References

- WAI-ARIA Grid Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/grid/
