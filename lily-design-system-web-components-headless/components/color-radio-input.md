# ColorRadioInput

A native `<input type="radio">`. No visible `<label>` is rendered — the consumer supplies the accessible name via `label` (aria-label) and may wrap the element in their own `<label>` if they want visible text too. `checked` is not two-way bound: consumers read/write it directly or via event handlers, matching native radio behaviour.

- Element: `<lily-color-radio-input>`

## Usage

From the Storybook story, `components/color-radio-input.stories.ts`.

```html
<lily-color-radio-input
  label="Blue"
  color="#005eb8"
  name="colour"
  value="blue"
></lily-color-radio-input>
```

## Attributes

- `color` — REQUIRED. The CSS colour: data-color and the `--color-radio-input-color` custom property; also the default value.
- `label` — REQUIRED. Accessible name, via aria-label: the colour's name in words.
- `name` — radio group name for mutual exclusion.
- `value` — the value representing this radio option (default: the colour).
- `checked`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (onchange, id, …).

## References

- `components/color-radio-input/index.md` (canonical contract)
