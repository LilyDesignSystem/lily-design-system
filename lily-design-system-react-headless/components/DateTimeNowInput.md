# DateTimeNowInput

A headless component that wraps a native `<input type="date">`, `<input type="time">`, and `<button type="button">` inside a `<div>`. The "Now" button sets both inputs to the current local date and time when clicked. Useful for event logging, timestamping, incident reporting, and any scenario where users need to quickly capture the current date and time or manually enter a specific date and time.

The Now button fills both fields with local time. For each field, omit the value for native editing or pass a value and update it in the corresponding change callback. Cancelling the click preserves both fields.

## Props

- `className` — string, optional. CSS class name.
- `label` — string, required. Accessible name for the wrapper group via aria-label.
- `dateLabel` — string, required. Accessible name for the date input via aria-label.
- `timeLabel` — string, required. Accessible name for the time input via aria-label.
- `nowLabel` — string, required. Accessible label and text for the "Now" button. The three come from the locale-translations packs: dateTimeNowInputLabels(pack).
- `dateValue` — string, default "". Current date value (format: YYYY-MM-DD).
- `timeValue` — string, default "". Current time value (format: HH:mm).
- `onDateChange` — callback when date value changes.
- `onTimeChange` — callback when time value changes.
- `required` — boolean, default false. Whether the inputs are required.
- `disabled` — boolean, default false. Whether the inputs and button are disabled.
- `...restProps` — additional HTML attributes spread onto the wrapper `<div>`.

## Usage

```tsx
<DateTimeNowInput
  label="Event time"
  {...dateTimeNowInputLabels(en)}
  dateValue={date}
  timeValue={time}
  onDateChange={setDate}
  onTimeChange={setTime}
/>
```

```tsx
<DateTimeNowInput label="Event time" {...dateTimeNowInputLabels(en)} dateValue={date} timeValue={time} onDateChange={setDate} onTimeChange={setTime} />

<DateTimeNowInput label="Heure" dateLabel="Date" timeLabel="Heure" nowLabel="Maintenant" dateValue={date} timeValue={time} onDateChange={setDate} onTimeChange={setTime} />
```

## Keyboard

- Tab: Moves focus between the date input, time input, and "Now" button
- Enter/Space on the "Now" button: Sets both inputs to the current date and time
- Arrow keys: Navigate within the date and time picker fields (native browser behavior)

## Accessibility

- role="group" on the wrapper with aria-label for grouping
- aria-label on the date input provides the accessible name
- aria-label on the time input provides the accessible name
- aria-label on the "Now" button describes its purpose

## Internationalization

- The label, dateLabel, timeLabel, and nowLabel props are the only user-facing strings
- No default labels: a missing one leaves its control unnamed rather than in English. dateTimeNowInputLabels(pack) from the locale-translations package gives all three in 64 locales.
- No other hardcoded user-facing strings

## References

- MDN date input: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/date
- MDN time input: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/time
