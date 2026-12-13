# CalendarRangePicker

A headless container for calendar-based date range selection. Renders a `<div>` with role="group" naming the controls the consumer puts inside it. Used in booking systems, travel planners, analytics dashboards, and reporting tools where users define start and end dates.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Accessible name describing the picker purpose.
- `children` — JSX.Element, required. Calendar grid content including date cells and navigation controls.
- `...restProps` — additional HTML attributes spread onto the `<div>`.

## Usage

```tsx
<CalendarRangePicker label="Select dates">{calendar}</CalendarRangePicker>
```

```tsx
<CalendarRangePicker label="Select travel dates">
  <CalendarTable label="January 2025">{weeks}</CalendarTable>
</CalendarRangePicker>
```

## Keyboard

- None built-in — the consumer should implement date cell navigation (arrow keys), selection (Enter/Space), and range extension (Shift+click) as appropriate.

## Accessibility

- role="group" groups the calendar controls under aria-label
- aria-label provides an accessible name for the calendar range picker

## Internationalization

- Label text comes through the label prop; no hardcoded strings
- All date content and navigation is provided by the consumer

## References

- WAI-ARIA Group Role: https://www.w3.org/TR/wai-aria-1.2/#group
- WAI-ARIA Grid Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/grid/
