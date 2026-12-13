# TimeInput

A native `<input type="time">`. Same shape as TextInput/TelInput; value format is HH:MM (24-hour), per the canonical contract.

- Element: `<lily-time-input>`

## Usage

From the Storybook story, `components/time-input.stories.ts`.

```html
<lily-time-input label="Appointment time"></lily-time-input>
```

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value (HH:MM); also a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (min, max, step, …).

## References

- `components/time-input/index.md` (canonical contract)
- MDN input type="time": https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/time
