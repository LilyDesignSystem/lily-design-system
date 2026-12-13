# TimePickerInput

A native `<input type="time">`, for built-in browser time selection behaviour (12-hour/24-hour format per browser locale).

- Element: `<lily-time-picker-input>`

## Usage

From the Storybook story, `components/time-picker-input.stories.ts`.

```html
<lily-time-picker-input label="Appointment time"></lily-time-picker-input>
```

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value (HH:MM); also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.

## References

- `components/time-picker-input/index.md` (canonical contract)
- MDN input type="time": https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/time
