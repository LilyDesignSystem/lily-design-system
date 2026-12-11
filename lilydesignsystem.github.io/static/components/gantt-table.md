# Gantt Table

A Gantt table (a.k.a. Gannt chart) is a component that displays project tasks and their timelines as horizontal bars along a time axis, providing a visual overview of project schedules, dependencies, and progress. Commonly used in project management tools, resource planning applications, and team collaboration platforms, the Gantt chart helps users understand task durations, overlaps, milestones, and sequencing at a glance.

**Status:** beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows.

This headless component renders a `<table>` element with `role="grid"` and an accessible label. The consumer provides the table structure with rows for tasks and columns for time periods, along with any visual bar representations.

## Implementation Notes

- Renders a `<table>` element with `role="grid"` for structured task/timeline grid semantics
- Consumer provides `<tr>` rows for tasks and `<td>`/`<th>` cells for time periods
- The grid structure allows screen readers to navigate tasks and time periods systematically
- Accepts `...restProps` for forwarding additional attributes to the table element
- No internal state -- purely a structural wrapper

## Props

- `label`: string (required) -- accessible name describing the Gantt chart content, applied via `aria-label`
- `children`: slot (required) -- table rows and cells representing tasks and timelines

## Usage

```html
<GanttTable
  caption="Project timeline"
  label="Q1 2025 schedule"
>
  <GanttTableThead>
    <GanttTableTr>
      <GanttTableTH scope="col">Task</GanttTableTH>
      <GanttTableTH scope="col">Jan</GanttTableTH>
      <GanttTableTH scope="col">Feb</GanttTableTH>
      <GanttTableTH scope="col">Mar</GanttTableTH>
    </GanttTableTr>
  </GanttTableThead>
  <GanttTableTbody>
    <GanttTableTr>
      <GanttTableTH scope="row">Design phase</GanttTableTH>
      <GanttTableTD active>████</GanttTableTD>
      <GanttTableTD active>████</GanttTableTD>
      <GanttTableTD></GanttTableTD>
    </GanttTableTr>
    <GanttTableTr>
      <GanttTableTH scope="row">Development</GanttTableTH>
      <GanttTableTD></GanttTableTD>
      <GanttTableTD active>████</GanttTableTD>
      <GanttTableTD active>████</GanttTableTD>
    </GanttTableTr>
  </GanttTableTbody>
</GanttTable>
```

## Keyboard Interactions

- Tab: moves to the table, on its one tab stop, and out of it
- ArrowRight / ArrowLeft: next or previous cell in the row, swapped in right-to-left; stops at the edge
- ArrowDown / ArrowUp: next or previous row; stops at the edge
- Home / End: first or last cell in the row
- Ctrl+Home / Ctrl+End (Cmd on macOS): first or last cell in the table
- PageDown / PageUp: ten rows, stopping at the edge
- Enter or F2: go to the first control in the cell, which keeps its own keys
- Escape: from a control, back to its cell

Selecting, sorting and editing are the consumer's. A consumer running its own grid keys, as the `gantt-chart` helper does, sets `data-consumer-keys` on the root.

## ARIA

- `role="grid"` -- identifies the table as an interactive grid widget
- `aria-label={label}` -- provides an accessible name describing the Gantt chart

## When to Use

- Use for schedule and timeline visualisation in project management tools.
- Use when tasks need to be displayed against a time axis showing durations, overlaps, and dependencies.
- Use when users need to see milestones and sequencing at a glance.
- Use in resource planning applications to show allocation across time periods.
- Use in sprint or release planning to communicate delivery timelines.

## When Not to Use

- Do not use for general tabular data without a time axis -- use Table or DataTable instead.
- Do not use for status boards or workflow columns -- use KanbanTable instead.
- Do not use for simple task lists without time dimensions -- use TaskList instead.
- Do not use for calendar date picking -- use CalendarTable instead.

## Headless

This headless component provides a `<table>` with `role="grid"` and `aria-label` for structured task/timeline grid semantics. The consumer provides all visual styling including bar rendering, color coding, column widths, and timeline axis formatting.

## Styles

The consumer provides all CSS styling. The component renders with a `.gantt-table` class for targeting. No default styles are included — this is a fully headless component.

## Testing

- Verify the component renders a `<table>` element with class `gantt-table`
- Verify role="grid"` -- identifies the table as an interactive grid widget
- Verify aria-label={label}` -- provides an accessible name describing the Gantt chart
- Verify pass-through attributes are applied

## Advice

- **Designers**: Use horizontal bars with distinct colors to represent task durations. Include clear column headers for time periods and a fixed task-name column for readability.
- **Developers**: the table owns the basic grid keys; the `gantt-chart` helper adds the rest (expanding rows, editing, dependencies) and runs its own, with `data-consumer-keys` set.

## Composition

GanttTable uses the Table composition pattern: GanttTable contains GanttTableThead, GanttTableTbody, and optionally GanttTableTfoot. Each section contains GanttTableTr elements, which contain `<th>` cells for task names and GanttTableTD cells for time period indicators. Use GanttTableTH inside a `<colgroup>` for column-level styling.

## Related components

- `gantt-table-tbody` — a Gantt chart table interactive grid tbody for planning schedule visualization <tbody>
- `gantt-table-tfoot` — a Gantt chart table interactive grid tfoot for planning schedule visualization <tfoot>
- `gantt-table-thead` — a Gantt chart table interactive grid thead for planning schedule visualization <thead>
- `gantt-table-tr` — a Gantt chart table interactive grid row for planning schedule visualization <tr>
- `gantt-table-td` — a Gantt chart table interactive grid data cell for planning schedule visualization <td>
- `gantt-table-th` — a Gantt chart table interactive grid header cell for planning schedule visualization <th>
- `table` — a table with rows and columns <table>

## Known limitations

None known.

## References

- WAI-ARIA Grid Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/grid/

---

Lily™ and Lily Design System™ are trademarks.
