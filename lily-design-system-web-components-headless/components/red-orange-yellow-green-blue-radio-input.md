# RedOrangeYellowGreenBlueRadioInput

A native `<input type="radio">`. No visible `<label>` is rendered — the consumer supplies the accessible name via `label` (aria-label) and may wrap the element in their own `<label>` if they want visible text too. `checked` is not two-way bound: consumers read/write it directly or via event handlers, matching native radio behaviour.

- Element: `<lily-red-orange-yellow-green-blue-radio-input>`

## Usage

From the Storybook story, `components/red-orange-yellow-green-blue-radio-input.stories.ts`.

```html
<lily-red-orange-yellow-green-blue-radio-input
  label="Email"
  name="delivery"
  value="email"
></lily-red-orange-yellow-green-blue-radio-input>
```

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `name` — radio group name for mutual exclusion.
- `value` — the value representing this radio option.
- `checked`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (onchange, id, …).

## References

- `components/red-orange-yellow-green-blue-radio-input/index.md` (canonical contract)
