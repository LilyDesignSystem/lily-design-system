# DateInput

A native `<input type="date">`. No visible `<label>` is rendered — the consumer supplies the accessible name via `label` (aria-label). The browser provides the native date-picker UI.

- Element: `<lily-date-input>`

## Usage

From the Storybook story, `components/date-input.stories.ts`.

```html
<lily-date-input label="Date of birth"></lily-date-input>
```

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — bindable date string (YYYY-MM-DD); also exposed as a live `value` property that proxies to the inner `<input>`.
- `min`, `max` — optional YYYY-MM-DD bounds.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>`.

## References

- `components/date-input/index.md` (canonical contract)
- MDN date input: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/date
