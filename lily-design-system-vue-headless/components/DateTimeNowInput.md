# DateTimeNowInput

A headless component that wraps a native `<input type="date">`, `<input type="time">`, and `<button type="button">` inside a `<div>`. The "Now" button sets both inputs to the current local date and time when clicked. Useful for event logging, timestamping, incident reporting, and any scenario where users need to quickly capture the current date and time or manually enter a specific date and time.

## Props

- `label` — string, required. Accessible name for the wrapper group via aria-label.
- `dateLabel` — string, required. Accessible name for the date input via aria-label.
- `timeLabel` — string, required. Accessible name for the time input via aria-label.
- `nowLabel` — string, required. Accessible label and text for the "Now" button. The three come from the locale-translations packs: dateTimeNowInputLabels(pack).
- `required` — boolean, default false. Whether the inputs are required.
- `disabled` — boolean, default false. Whether the inputs and button are disabled.

## Models

- `dateValue` — string, default "". Bindable date string (format: YYYY-MM-DD).
- `timeValue` — string, default "". Bindable time string (format: HH:mm).

## Usage

```vue
<DateTimeNowInput
  label="Event time"
  v-bind="dateTimeNowInputLabels(en)"
  v-model:dateValue="date"
  v-model:timeValue="time"
/>
```

```vue
<!-- Basic usage -->
<DateTimeNowInput
  label="Event time"
  v-bind="dateTimeNowInputLabels(en)"
  v-model:dateValue="date"
  v-model:timeValue="time"
/>

<!-- Custom labels for internationalization -->
<DateTimeNowInput
  label="Heure"
  dateLabel="Date"
  timeLabel="Heure"
  nowLabel="Maintenant"
  v-model:dateValue="date"
  v-model:timeValue="time"
/>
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
