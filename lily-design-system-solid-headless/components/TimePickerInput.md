# TimePickerInput

A headless time picker that wraps a native `<input type="time">` element, allowing users to select a specific time of day. Often used alongside date pickers in forms, scheduling tools, or booking systems. The native input handles 12-hour/24-hour format based on the browser locale. Supports two-way data binding and standard form validation attributes.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Accessible name via aria-label.
- `value` — string, default "". Current time value in HH:MM format; bindable with value + onChange.
- `required` — boolean, default false. Whether a value is required for form submission.
- `disabled` — boolean, default false. Whether the input is disabled.
- `...restProps` — additional HTML attributes spread onto the `<input>`.

## Usage

```tsx
<TimePickerInput
  label="Appointment time"
  value={value}
  onChange={setValue}
/>
```

```tsx
<TimePickerInput
  label="Departure time"
  value={value}
  onChange={setValue}
  required
/>
```

## Keyboard

- Tab: move focus to/from the time input
- ArrowUp/ArrowDown: increment/decrement the focused time segment
- ArrowLeft/ArrowRight: move between time segments

## Accessibility

- aria-label={label} provides an accessible name for the time input

## Internationalization

- The label prop accepts any translated string
- Time format is locale-dependent via native browser behavior

## References

- MDN input type="time": https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/time
