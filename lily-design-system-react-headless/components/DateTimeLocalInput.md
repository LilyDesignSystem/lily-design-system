# DateTimeLocalInput

A datetime-local input allows users to select both a date and time using the native `<input type="datetime-local">` element. It provides accessible labelling via `aria-label` and a controlled value for reactive form state.

This component is useful for scheduling interfaces, event creation forms, appointment booking, and any scenario where both date and time must be captured in a single field. The value follows the format `YYYY-MM-DDThh:mm`, and the browser provides the native date-time picker UI.

## Implementation Notes

- Renders a single `<input type="datetime-local">` element with no wrapper
- Uses `aria-label` for accessible naming instead of a visible `<label>` element
- Supports controlled component usage for the `value` prop
- The browser provides the native datetime picker UI
- Spreads `restProps` onto the input element for consumer extensibility

## Props

- A visible label or `aria-labelledby` can name the control. If neither is available, supply `label`.
- Omit `value` for native editing. Use `defaultValue` for the initial value and form reset. For controlled use, update `value` with the string received by `onChange`. Use `YYYY-MM-DDThh:mm` strings.
- `min`: string (default: undefined) -- minimum allowed datetime
- `max`: string (default: undefined) -- maximum allowed datetime
- `required`: boolean (default: false) -- whether the input is required for form submission
- `disabled`: boolean (default: false) -- whether the input is disabled
- `...restProps`: unknown -- additional attributes spread onto the input element

## Usage

```tsx
<DateTimeLocalInput
  label="Event start"
  value={value}
  onChange={setValue}
/>
```

```tsx
<DateTimeLocalInput
  label="Appointment"
  value={value}
  onChange={setValue}
  min="2024-01-01T08:00"
  max="2024-12-31T18:00"
/>
```

```tsx
<DateTimeLocalInput
  label="Departure time"
  value={value}
  onChange={setValue}
  required
  disabled={isLocked}
/>
```

## Keyboard Interactions

- Tab: Moves focus to and from the datetime input (native browser behavior)
- Arrow keys: Navigate within the datetime picker fields (native browser behavior)
- Enter: Opens or confirms the datetime picker (native browser behavior)

## ARIA

- `aria-label={label}` -- provides an accessible name for the datetime input since there is no visible `<label>` element

## References

- MDN datetime-local input: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/datetime-local
