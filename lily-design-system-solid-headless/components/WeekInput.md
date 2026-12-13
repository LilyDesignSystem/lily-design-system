# WeekInput

A headless week input using the native HTML `<input type="week">` element. Renders a week picker control for selecting a specific week of the year, with values in ISO 8601 YYYY-Www format (e.g., "2024-W01"). Useful for scheduling applications, time tracking systems, reporting tools, and any scenario where data is organized by week rather than by specific date.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Accessible name via aria-label.
- `value` — string, default "". Bindable week value in YYYY-Www format; supports value + onChange.
- `required` — boolean, default false. Whether the field is required.
- `disabled` — boolean, default false. Whether the field is disabled.
- `...restProps` — additional HTML attributes spread onto the `<input>`.

## Usage

```tsx
<WeekInput
  label="Select week"
  value={value}
  onChange={setValue}
/>
```

```tsx
<WeekInput
  label="Report week"
  value={selectedWeek}
  onChange={setSelectedWeek}
  required
/>
```

## Keyboard

- ArrowUp/ArrowDown: adjust the focused segment (year or week number)
- ArrowLeft/ArrowRight: move between year and week segments
- Enter: confirm selection (native behavior, varies by browser)

## Accessibility

- aria-label={label} provides the accessible name since no visible label is associated

## Internationalization

- The label prop accepts any translated string
- No hardcoded user-facing strings

## References

- MDN input type="week": https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/week
