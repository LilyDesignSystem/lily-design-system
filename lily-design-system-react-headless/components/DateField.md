# DateField

Ask for a familiar date, such as a birthday, using separate text fields for its parts. Tab moves between the fields in their displayed order. Each requests a numeric keyboard.

## Props

- `label` names the fieldset through its legend. Supply `yearLabel`, `monthLabel` and `dayLabel` for the parts you show.
- `precision` selects the parts and value format. Use `day` (default) for `YYYY-MM-DD`, `month` for `YYYY-MM`, or `year` for `YYYY`.
- `order` controls the displayed order. Choose `ymd` (default), `dmy` or `mdy`. The value always starts with the year.
- `autocomplete="bday"` gives each part its corresponding birthday autofill hint.
- `required` applies to every displayed part. `disabled` disables the fieldset.
- `id` overrides the generated base for the input, description and error ids.
- `description` and `error` supply text below the fields.

Pass `value` and `onChange` to track edits. The value is an empty string while a displayed part is missing or contains non-digits. Completed parts are padded in the value, so typing `3` for March can produce `2019-03` while the field still shows `3`. Validate calendar dates in your application.

## Form submission

With `name="start"` and `precision="month"`, the form sends `start-year` and `start-month`. Set `form` to the id of a separate form to associate every part with it. A reset restores the initial date when it matches the current precision. Cancelling the reset preserves partial edits.

If the parent stores the date too, reset its state in the form reset handler. A native reset does not call `onChange`.

## Usage

```tsx
<DateField
  label="Start date"
  dayLabel="Day"
  monthLabel="Month"
  yearLabel="Year"
  value={value}
  onChange={setValue}
/>
```

```tsx
<DateField
  label="End date"
  dayLabel="Day"
  monthLabel="Month"
  yearLabel="Year"
  value={value}
  onChange={setValue}
  error="Required"
  required
/>
```

```tsx
<DateField
  label="Birthday"
  dayLabel="Day"
  monthLabel="Month"
  yearLabel="Year"
  value={value}
  onChange={setValue}
  autocomplete="bday"
/>
```

## Accessibility

Each input has its own visible label. The fieldset references the description and error through `aria-describedby`. An error marks each displayed input with `aria-invalid="true"` and appears in a paragraph with `role="alert"`.

## References

- ARIA Error Handling: https://www.w3.org/WAI/WCAG22/Techniques/aria/ARIA21
- WAI Forms Tutorial: https://www.w3.org/WAI/tutorials/forms/
