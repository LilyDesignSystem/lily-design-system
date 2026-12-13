# NumberInput

A native `<input type="number">`. `min`, `max`, and `step` are not special-cased: HTMLInputElement reflects them as plain string content attributes, so they pass straight through to the `<input>` via the rest mechanism like any other attribute (id, name, placeholder, …).

- Element: `<lily-number-input>`

## Usage

From the Storybook story, `components/number-input.stories.ts`.

```html
<lily-number-input
  label="Age"
  min="0"
  max="120"
></lily-number-input>
```

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial numeric value; also a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (min, max, step, id, name, …).

## References

- `components/number-input/index.md` (canonical contract)
