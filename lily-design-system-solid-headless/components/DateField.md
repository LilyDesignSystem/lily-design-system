# DateField

A date asked for as three parts, day, month and year, in a `<fieldset>` named by its `<legend>`, with optional helper text and an error message, all linked by generated ids. It suits dates people know by heart, such as a date of birth. The order of the parts and every label are the consumer's: there is no regional or English default.

## Form submission

With `name="start"` and `precision="month"`, the form sends `start-year` and `start-month`. Set `form` to the id of a separate form to associate every part with it. A reset restores the initial date when it matches the current precision. Cancelling the reset preserves partial edits.

If the parent stores the date too, reset its state in the form reset handler. A native reset does not call `onChange`.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. The legend, naming the whole date.
- `dayLabel, monthLabel, yearLabel` — string. The parts' labels; each is required when its part is shown.
- `order` — "ymd" | "dmy" | "mdy", default "ymd" (ISO 8601). The order of the parts.
- `precision` — "day" | "month" | "year", default "day". A month asks for month and year, a year for the year alone; the value is YYYY-MM or YYYY, never padded with an invented day or month (openEHR DV_DATE, FHIR partial dates).
- `value` — string, default "". `YYYY-MM-DD`, `YYYY-MM` or `YYYY` according to precision, or `""` while incomplete. A new value fills the parts; onChange reports each change.
- `onChange` — (value: string) => void, optional.
- `name` — string, optional. Base name: the parts are {name}-day, -month, -year.
- `autocomplete` — "bday", optional. A date of birth: the parts autocomplete as bday-day, -month, -year.
- `description` — string, optional. Helper text, linked from the fieldset.
- `error` — string, optional. Error message, linked from the fieldset and announced.
- `required` — boolean, default false. Every part is required.
- `disabled` — boolean, default false. The fieldset and its parts are disabled.
- `id` — string, optional. Base id: the parts are {id}-day, -month, -year.
- `...restProps` — additional HTML attributes spread onto the `<fieldset>`.

## Usage

```tsx
<DateField
  label="Date of birth"
  dayLabel="Day"
  monthLabel="Month"
  yearLabel="Year"
  value={value}
  onChange={setValue}
/>
```

## Keyboard

- Tab moves between the parts; each is a native text field

## Accessibility

- `<fieldset>` + `<legend>` name the group, announced with each part
- `<label htmlFor>` names each part
- aria-describedby on the fieldset links the description and the error
- aria-invalid="true" on each part while an error is shown
- role="alert" on the error paragraph announces it

## Internationalization

- Every label is a prop, and the order is a prop: no English, no regional default

## References

- WAI Forms Tutorial, grouping controls: https://www.w3.org/WAI/tutorials/forms/grouping/
