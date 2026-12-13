# MonthInput

A native `<input type="month">`, storing the month in "YYYY-MM" format.

- Element: `<lily-month-input>`

## Usage

From the Storybook story, `components/month-input.stories.ts`.

```html
<lily-month-input label="Start month"></lily-month-input>
```

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value ("YYYY-MM"); also a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (min, max, id, name, …).

## References

- `components/month-input/index.md` (canonical contract)
