# WeekInput

A native `<input type="week">`. Value format is ISO 8601 YYYY-Www, per the canonical contract. Same shape as TextInput/TelInput.

- Element: `<lily-week-input>`

## Usage

From the Storybook story, `components/week-input.stories.ts`.

```html
<lily-week-input label="Sprint start week"></lily-week-input>
```

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value (YYYY-Www); also a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (min, max, …).

## References

- `components/week-input/index.md` (canonical contract)
- MDN input type="week": https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/week
