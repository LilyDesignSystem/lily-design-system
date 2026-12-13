# DateTimeLocalInput

A native `<input type="datetime-local">` for entering a date and time without a time zone. No visible `<label>` is rendered — the consumer supplies the accessible name via `label` (aria-label). The browser provides the native datetime-picker UI.

- Element: `<lily-date-time-local-input>`

## Usage

From the Storybook story, `components/date-time-local-input.stories.ts`.

```html
<lily-date-time-local-input label="Appointment"></lily-date-time-local-input>
```

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — bindable datetime string (YYYY-MM-DDThh:mm); also exposed as a live `value` property that proxies to the inner `<input>`.
- `min`, `max` — optional datetime bounds.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>`.

## References

- `components/date-time-local-input/index.md` (canonical contract)
- MDN datetime-local input: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/datetime-local
