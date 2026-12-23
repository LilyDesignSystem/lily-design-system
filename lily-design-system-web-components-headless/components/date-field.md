# DateField

A date asked for as three parts, day, month and year, in a `<fieldset>` named by its `<legend>`, with optional helper text and an error message, all linked by generated ids. The element builds a `<fieldset class="date-field">` inside itself. The order of the parts and every label are the consumer's: there is no regional or English default.

- Element: `<lily-date-field>`

## Form submission

With `name="start"` and `precision="month"`, the form sends `start-year` and `start-month`. Set `form` to the id of a separate form to associate every part with it. A reset restores the initial date when it matches the current precision. Cancelling the reset preserves partial edits.

## Usage

From the Storybook story, `components/date-field.stories.ts`.

```html
<lily-date-field
  label="Date of birth"
  day-label="Day"
  month-label="Month"
  year-label="Year"
  order="dmy"
  description="For example, 27 3 2007"
></lily-date-field>
```

## Attributes

- `label` — REQUIRED. The legend, naming the whole date.
- `day-label`, `month-label`, `year-label` — each REQUIRED when its part is shown. The parts' labels.
- `order` — "ymd" (ISO 8601, default) | "dmy" | "mdy". The order of the parts.
- `precision` — "day" (default) | "month" | "year". A month asks for month and year, a year for the year alone; the value is YYYY-MM or YYYY, never padded with an invented day or month (openEHR DV_DATE, FHIR partial dates).
- `value` — `YYYY-MM-DD`, `YYYY-MM` or `YYYY` according to precision, or `""` while incomplete; also a live `value` property. A new value fills the parts; "input" and "change" bubble from the parts.
- `name` — optional base name: the parts are {name}-day, -month, -year.
- `autocomplete` — "bday", optional: the parts autocomplete as bday-day, -month, -year.
- `description`, `error` — optional, linked from the fieldset.
- `required`, `disabled` — presence-based booleans.
- `id` — optional base id for the parts (read once and removed from the host).

## References

- `components/date-field/index.md` (canonical contract)
- WAI Forms Tutorial, grouping controls: https://www.w3.org/WAI/tutorials/forms/grouping/
