# GanttTableTD

A Gantt chart table interactive grid data cell for planning schedule visualization <td>.

See `components/gantt-table-td/index.md` for canonical documentation.

## Parameters

- `Label`: string (optional) — accessible label set on `aria-label`
- `Active`: bool — the grid's tab stop: `tabindex` 0, else -1
- `CssClass`: string — extra CSS classes appended to `gantt-table-td`
- `ChildContent`: RenderFragment — component content
- `AdditionalAttributes`: catches unmatched HTML attributes

## Usage

```razor
<GanttTableTD>
    Content
</GanttTableTD>
```
