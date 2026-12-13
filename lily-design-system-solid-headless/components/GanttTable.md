# GanttTable

An interactive Gantt table that displays project tasks and their timelines as a structured grid widget. Renders a `<table>` element with role="grid" and an accessible label. Supports an optional visible caption. Commonly used in project management tools and resource planning applications.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Accessible name describing the Gantt table content.
- `caption` — string, optional. Visible caption text displayed above the table.
- `children` — JSX.Element, required. GanttTableThead, GanttTableTbody, GanttTableTfoot elements.
- `...restProps` — additional HTML attributes spread onto the `<table>`.

## Usage

```tsx
<GanttTable label="Project timeline">
  <GanttTableThead>
    <GanttTableTr>
      <th>Task</th>
      <th>Week 1</th>
      <th>Week 2</th>
      <th>Week 3</th>
    </GanttTableTr>
  </GanttTableThead>
  <GanttTableTbody>
    <GanttTableTr>
      <th>Design</th>
      <GanttTableTD active>---</GanttTableTD>
      <GanttTableTD />
      <GanttTableTD />
    </GanttTableTr>
  </GanttTableTbody>
</GanttTable>
```

## Keyboard

- Arrows, Home, End, Ctrl+Home, Ctrl+End, PageUp, PageDown, Enter, F2 and Escape over the cells, with one tab stop; data-consumer-keys on the root turns them off.

## Accessibility

- role="grid" identifies the table as an interactive grid widget
- aria-label provides an accessible name describing the Gantt table
- `<caption>` provides a visible accessible name when the caption prop is set

## Internationalization

- The label and caption props provide all text; no hardcoded strings
- All content comes through the children prop

## References

- WAI-ARIA Grid Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/grid/
