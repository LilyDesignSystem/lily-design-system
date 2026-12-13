# TimeInput

A headless time input using the native HTML `<input type="time">` element. Renders a time picker control appropriate to the user's browser and OS, allowing users to enter hours and minutes in a localized format. Commonly used for scheduling interfaces, appointment forms, event planners, and any form requiring time-of-day entry. The value uses HH:MM format (24-hour).

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Accessible name via aria-label.
- `value` — string, default "". Bindable time value in HH:MM format; supports value + onChange.
- `required` — boolean, default false. Whether the field is required.
- `disabled` — boolean, default false. Whether the field is disabled.
- `...restProps` — additional HTML attributes spread onto the `<input>`.

## Usage

```tsx
<TimeInput
  label="Start time"
  value={value}
  onChange={setValue}
/>
```

```tsx
<TimeInput
  label="Deadline"
  value={deadline}
  onChange={setDeadline}
  min="09:00"
  max="17:00"
/>
```

## Keyboard

- Arrow keys: adjust hours/minutes, Tab between segments (native behavior)

## Accessibility

- aria-label={label} provides an accessible name since no visible `<label>` is included

## Internationalization

- The label prop accepts any translated string
- No hardcoded user-facing strings

## References

- MDN input type="time": https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/time
