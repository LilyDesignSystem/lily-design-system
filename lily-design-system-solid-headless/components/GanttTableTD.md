# GanttTableTD

A single cell within a GanttTableTr representing a time period in the Gantt table grid. Renders as a `<td>` with role="gridcell". Supports an active state that makes the cell a tab stop (tabindex="0"); it does not set aria-selected, which would announce focus as selection.

## Props

- `class` — string, optional. CSS class name.
- `active` — boolean, default false. Whether this cell represents an active time period for the task.
- `children` — JSX.Element, optional. Cell content such as bar indicators or duration text.
- `...restProps` — additional HTML attributes spread onto the `<td>`.

## Usage

```tsx
<GanttTableTD active>---</GanttTableTD>
<GanttTableTD />
```

```tsx
<GanttTableTD active>---</GanttTableTD>
```

```tsx
<GanttTableTD />
```

```tsx
<GanttTableTD active>◆</GanttTableTD>
```

## Keyboard

- None built-in — keyboard navigation is handled at the GanttTable grid level.

## Accessibility

- role="gridcell" identifies the cell as part of a grid
- `active` is the roving tab stop only: it never sets aria-selected, because focus is not selection (a grid with real selection passes aria-selected itself)
- Roving tabindex: tabindex="0" when active, "-1" otherwise

## Internationalization

- Cell content comes through children prop; no hardcoded strings

## References

- WAI-ARIA Grid Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/grid/
